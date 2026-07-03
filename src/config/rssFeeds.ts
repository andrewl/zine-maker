export interface RssFeed {
  name: string;
  url: string;
  type: 'live' | 'rss' | 'playlist';
  cors?: boolean;
  playlist?: { title: string; url: string; author?: string }[];
}

// Optionally set a CORS proxy prefix if your browser blocks cross-origin RSS fetches
// Preferred CORS proxy
export const corsProxy: string | null = 'https://corsproxy.io/?url=';

import { pirateLiveFeeds, piratePlaylistFeed } from './pirateStations';

export const rssFeeds: RssFeed[] = [
];

// Additional proxies disabled; using corsproxy.io per preference
export const corsProxies: string[] = [];


