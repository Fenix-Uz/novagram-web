import {
  NOVAGRAM_ANALYTICS_AUTH_TOKEN,
  NOVAGRAM_ANALYTICS_DATABASE_URL,
} from './novagramAnalyticsConfig';

export type NovagramStats = {
  deviceCount: number;
  accountCount: number;
};

const DEVICE_ID_KEY = 'novagram_device_id';
const DEVICE_COUNTED_KEY = 'novagram_device_counted';
const SEEN_ACCOUNTS_KEY = 'novagram_seen_accounts';

const STATS_PATH = 'stats';
const DEVICE_COUNT_PATH = 'stats/deviceCount';
const ACCOUNT_COUNT_PATH = 'stats/accountCount';

const REQUEST_TIMEOUT_MS = 10000;

export function isNovagramAnalyticsEnabled(): boolean {
  return Boolean(NOVAGRAM_ANALYTICS_DATABASE_URL);
}

// Counts this browser/device once, ever — deduplicated via `localStorage`.
export async function countNovagramDevice(): Promise<void> {
  if (!isNovagramAnalyticsEnabled() || localStorage.getItem(DEVICE_COUNTED_KEY)) {
    return;
  }

  ensureDeviceId();

  const wasIncremented = await incrementCounter(DEVICE_COUNT_PATH);
  if (wasIncremented) {
    localStorage.setItem(DEVICE_COUNTED_KEY, '1');
  }
}

// Counts each distinct account once, ever — deduplicated via a `localStorage` set.
export async function countNovagramAccount(accountId: string): Promise<void> {
  if (!isNovagramAnalyticsEnabled()) {
    return;
  }

  const seenAccounts = readSeenAccounts();
  if (seenAccounts.has(accountId)) {
    return;
  }

  const wasIncremented = await incrementCounter(ACCOUNT_COUNT_PATH);
  if (wasIncremented) {
    seenAccounts.add(accountId);
    localStorage.setItem(SEEN_ACCOUNTS_KEY, JSON.stringify([...seenAccounts]));
  }
}

export async function fetchNovagramStats(): Promise<NovagramStats | undefined> {
  if (!isNovagramAnalyticsEnabled()) {
    return undefined;
  }

  try {
    const response = await fetchWithTimeout(buildUrl(STATS_PATH), { method: 'GET' });
    if (!response.ok) {
      return undefined;
    }

    const data = await response.json() as { deviceCount?: number; accountCount?: number } | undefined;
    return {
      deviceCount: Number(data?.deviceCount) || 0,
      accountCount: Number(data?.accountCount) || 0,
    };
  } catch {
    return undefined;
  }
}

// Firebase Realtime Database atomic, server-side increment via REST.
async function incrementCounter(path: string): Promise<boolean> {
  try {
    const response = await fetchWithTimeout(buildUrl(path), {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ '.sv': { increment: 1 } }),
    });
    return response.ok;
  } catch {
    return false;
  }
}

function ensureDeviceId(): void {
  if (localStorage.getItem(DEVICE_ID_KEY)) {
    return;
  }
  localStorage.setItem(DEVICE_ID_KEY, generateDeviceId());
}

function readSeenAccounts(): Set<string> {
  try {
    const raw = localStorage.getItem(SEEN_ACCOUNTS_KEY);
    if (!raw) {
      return new Set();
    }
    const parsed = JSON.parse(raw) as string[];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

function buildUrl(path: string): string {
  const base = NOVAGRAM_ANALYTICS_DATABASE_URL.replace(/\/$/, '');
  const auth = NOVAGRAM_ANALYTICS_AUTH_TOKEN ? `?auth=${NOVAGRAM_ANALYTICS_AUTH_TOKEN}` : '';
  return `${base}/${path}.json${auth}`;
}

function generateDeviceId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

async function fetchWithTimeout(url: string, init: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timeoutId);
  }
}
