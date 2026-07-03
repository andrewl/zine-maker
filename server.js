import { createReadStream } from 'node:fs';
import { promises as fs } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const PORT = Number(process.env.PORT ?? 3000);
const ROOT_DIR = resolve(fileURLToPath(new URL('.', import.meta.url)));
const DATA_DIR = resolve(ROOT_DIR, 'data', 'documents');
const DIST_DIR = resolve(ROOT_DIR, 'dist');
const MAX_REQUEST_BYTES = 10 * 1024 * 1024;

const MIME_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

const JSON_HEADERS = { 'content-type': 'application/json; charset=utf-8' };

function canWriteResponse(res) {
  return !res.headersSent && !res.writableEnded;
}

function sendJson(res, statusCode, payload) {
  if (!canWriteResponse(res)) return;
  res.writeHead(statusCode, JSON_HEADERS);
  res.end(JSON.stringify(payload));
}

function sendError(res, statusCode, message) {
  sendJson(res, statusCode, { error: message });
}

function documentPath(id) {
  if (!/^[A-Za-z0-9._-]+$/.test(id)) return null;
  return join(DATA_DIR, `${id}.json`);
}

async function ensureDataDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function readBody(req) {
  const chunks = [];
  let size = 0;

  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_REQUEST_BYTES) {
      throw new Error('Request body too large');
    }
    chunks.push(chunk);
  }

  return Buffer.concat(chunks).toString('utf8');
}

async function parseJsonBody(req) {
  const raw = await readBody(req);
  if (!raw.trim()) {
    throw new Error('Request body is required');
  }
  return JSON.parse(raw);
}

async function loadDocument(id) {
  const path = documentPath(id);
  if (!path) return null;
  try {
    const raw = await fs.readFile(path, 'utf8');
    return JSON.parse(raw);
  } catch (error) {
    if (error && typeof error === 'object' && 'code' in error && error.code === 'ENOENT') {
      return null;
    }
    throw error;
  }
}

async function saveDocument(document) {
  if (!document || typeof document !== 'object') {
    throw new Error('Document must be a JSON object');
  }

  const id = document.id;
  if (typeof id !== 'string' || !id) {
    throw new Error('Document id is required');
  }

  const path = documentPath(id);
  if (!path) {
    throw new Error('Document id contains invalid characters');
  }

  await fs.writeFile(path, `${JSON.stringify(document, null, 2)}\n`, 'utf8');
}

async function listDocuments() {
  await ensureDataDir();
  const entries = await fs.readdir(DATA_DIR, { withFileTypes: true });
  const documents = [];

  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith('.json')) continue;
    const filePath = join(DATA_DIR, entry.name);
    const raw = await fs.readFile(filePath, 'utf8');
    documents.push(JSON.parse(raw));
  }

  return documents;
}

async function handleApi(req, res, pathname) {
  if (pathname === '/api/documents' && req.method === 'GET') {
    const documents = await listDocuments();
    sendJson(res, 200, documents);
    return true;
  }

  if (pathname === '/api/documents' && req.method === 'POST') {
    const document = await parseJsonBody(req);
    await saveDocument(document);
    sendJson(res, 201, { ok: true, id: document.id });
    return true;
  }

  if (pathname === '/api/documents' && req.method === 'DELETE') {
    await ensureDataDir();
    const entries = await fs.readdir(DATA_DIR, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isFile() && entry.name.endsWith('.json')) {
        await fs.unlink(join(DATA_DIR, entry.name));
      }
    }
    sendJson(res, 200, { ok: true });
    return true;
  }

  if (!pathname.startsWith('/api/documents/')) {
    return false;
  }

  const id = decodeURIComponent(pathname.slice('/api/documents/'.length));
  const path = documentPath(id);
  if (!path) {
    sendError(res, 400, 'Invalid document id');
    return true;
  }

  if (req.method === 'GET') {
    const document = await loadDocument(id);
    if (!document) {
      sendError(res, 404, 'Document not found');
      return true;
    }
    sendJson(res, 200, document);
    return true;
  }

  if (req.method === 'DELETE') {
    try {
      await fs.unlink(path);
      sendJson(res, 200, { ok: true });
    } catch (error) {
      if (error && typeof error === 'object' && 'code' in error && error.code === 'ENOENT') {
        sendError(res, 404, 'Document not found');
        return true;
      }
      throw error;
    }
    return true;
  }

  if (req.method === 'PATCH') {
    const body = await parseJsonBody(req);
    if (typeof body.name !== 'string' || !body.name.trim()) {
      sendError(res, 400, 'name is required');
      return true;
    }

    const existing = await loadDocument(id);
    if (!existing) {
      sendError(res, 404, 'Document not found');
      return true;
    }

    const updated = {
      ...existing,
      name: body.name.trim(),
      modifiedAt: new Date().toISOString(),
    };
    await saveDocument(updated);
    sendJson(res, 200, updated);
    return true;
  }

  sendError(res, 405, 'Method not allowed');
  return true;
}

async function streamFile(res, filePath) {
  const extension = extname(filePath);
  const contentType = MIME_TYPES[extension] || 'application/octet-stream';

  return new Promise((resolvePromise, rejectPromise) => {
    const stream = createReadStream(filePath);
    let settled = false;

    function fail(error) {
      if (settled) return;
      settled = true;
      rejectPromise(error);
    }

    function done() {
      if (settled) return;
      settled = true;
      resolvePromise(undefined);
    }

    stream.on('error', fail);
    stream.on('open', () => {
      if (!canWriteResponse(res)) {
        fail(new Error('Response already sent'));
        return;
      }
      res.writeHead(200, { 'content-type': contentType });
      stream.pipe(res);
    });
    stream.on('end', done);
    res.on('close', done);
    res.on('error', fail);
  });
}

async function serveStatic(res, pathname) {
  const requested = pathname === '/' ? '/index.html' : pathname;
  const normalized = normalize(requested).replace(/^(\.\.[/\\])+/, '');
  const filePath = resolve(DIST_DIR, `.${normalized}`);

  if (!filePath.startsWith(DIST_DIR)) {
    sendError(res, 400, 'Invalid path');
    return;
  }

  try {
    const stat = await fs.stat(filePath);
    if (stat.isFile()) {
      await streamFile(res, filePath);
      return;
    }
  } catch (error) {
    if (!(error && typeof error === 'object' && 'code' in error && error.code === 'ENOENT')) {
      throw error;
    }
  }

  const indexPath = join(DIST_DIR, 'index.html');
  try {
    await streamFile(res, indexPath);
  } catch (error) {
    if (error && typeof error === 'object' && 'code' in error && error.code === 'ENOENT') {
      sendError(res, 503, 'Frontend build is missing. Run npm run build.');
      return;
    }
    throw error;
  }
}

await ensureDataDir();

const server = createServer(async (req, res) => {
  if (!req.url || !req.method) {
    sendError(res, 400, 'Bad request');
    return;
  }

  try {
    const url = new URL(req.url, `http://${req.headers.host ?? 'localhost'}`);
    const handled = await handleApi(req, res, url.pathname);
    if (handled) return;

    await serveStatic(res, url.pathname);
  } catch (error) {
    if (!canWriteResponse(res)) {
      return;
    }
    if (error instanceof SyntaxError) {
      sendError(res, 400, 'Invalid JSON payload');
      return;
    }
    if (error instanceof Error && error.message === 'Request body too large') {
      sendError(res, 413, error.message);
      return;
    }
    if (error instanceof Error) {
      sendError(res, 500, error.message);
      return;
    }
    sendError(res, 500, 'Internal server error');
  }
});

server.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
