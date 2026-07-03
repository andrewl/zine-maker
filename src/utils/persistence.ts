import type { ZineProject } from '@/types';

const DOCUMENTS_API_PATH = '/api/documents';
const LAST_PROJECT_ID_KEY = 'lastOpenProjectId';

type PersistedProject = Omit<ZineProject, 'createdAt' | 'modifiedAt'> & {
  createdAt: string;
  modifiedAt: string;
};

function toPersistedProject(project: ZineProject): PersistedProject {
  return JSON.parse(JSON.stringify(project, (_key, value) => {
    if (value instanceof Date) return value.toISOString();
    return value;
  })) as PersistedProject;
}

function reviveProject(project: PersistedProject): ZineProject {
  const revived = {
    ...project,
    createdAt: new Date(project.createdAt),
    modifiedAt: new Date(project.modifiedAt),
  } as ZineProject;

  if (!revived.formatVersion) {
    revived.formatVersion = 2;
  }

  return revived;
}

async function assertResponseOk(response: Response): Promise<void> {
  if (response.ok) return;

  const text = await response.text();
  if (text) {
    throw new Error(text);
  }
  throw new Error(`Request failed with ${response.status}`);
}

export async function saveProject(project: ZineProject): Promise<void> {
  const serialized = toPersistedProject(project);
  const response = await fetch(DOCUMENTS_API_PATH, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(serialized),
  });
  await assertResponseOk(response);
  await saveLastOpenProjectId(project.id);
}

export async function loadProject(id: string): Promise<ZineProject | undefined> {
  const response = await fetch(`${DOCUMENTS_API_PATH}/${encodeURIComponent(id)}`);
  if (response.status === 404) {
    return undefined;
  }
  await assertResponseOk(response);

  return reviveProject((await response.json()) as PersistedProject);
}

export async function getAllProjects(): Promise<ZineProject[]> {
  const response = await fetch(DOCUMENTS_API_PATH);
  await assertResponseOk(response);
  const projects = (await response.json()) as PersistedProject[];
  return projects.map(reviveProject);
}

export async function deleteProject(id: string): Promise<void> {
  const response = await fetch(`${DOCUMENTS_API_PATH}/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  await assertResponseOk(response);
}

export async function renameProject(id: string, newName: string): Promise<void> {
  const response = await fetch(`${DOCUMENTS_API_PATH}/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name: newName }),
  });
  await assertResponseOk(response);
}

export async function deleteAllProjects(): Promise<void> {
  const response = await fetch(DOCUMENTS_API_PATH, { method: 'DELETE' });
  await assertResponseOk(response);
}

export async function saveLastOpenProjectId(id: string): Promise<void> {
  localStorage.setItem(LAST_PROJECT_ID_KEY, id);
}

export function getLastOpenProjectId(): string | null {
  return localStorage.getItem(LAST_PROJECT_ID_KEY);
}
