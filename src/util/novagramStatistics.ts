// REST client for the Novagram Statistics API (https://statistics.novagram.org).
// Mirrors the iOS FenixuzStatisticsClient. The server dedups by `device_id`, so
// install / accountCreate / accountDelete are idempotent — calling one twice with
// the same id won't double-count.
//
// fetchStats() swallows failures and returns undefined. The mutation calls
// (registerInstall / registerAccountCreate / registerAccountDelete) reject on a
// network / non-2xx failure so the caller can roll back its optimistic flag; every
// call site wraps them so a failed analytics call never breaks the app.

const STATS_BASE = 'https://statistics.novagram.org';
const STATS_API_KEY = 'fbebe2c70b4ac933afce001192f3cdf6f88624d65317ddc3c63bf067577e8c3a';

const REQUEST_TIMEOUT_MS = 15000;
const DEVICE_ID_KEY = 'novagram_device_id';

export type NovagramStats = {
  downloads: number;
  active: number;
};

// Stable per-browser id, surviving reloads (and reinstalls while localStorage lives).
export function getNovagramDeviceId(): string {
  let deviceId = localStorage.getItem(DEVICE_ID_KEY);
  if (!deviceId) {
    deviceId = generateDeviceId();
    localStorage.setItem(DEVICE_ID_KEY, deviceId);
  }
  return deviceId;
}

export async function fetchStats(): Promise<NovagramStats | undefined> {
  try {
    const data = await request('/v1/stats', 'GET') as { downloads?: number; active?: number } | undefined;
    if (!data) {
      return undefined;
    }
    return {
      downloads: Number(data.downloads) || 0,
      active: Number(data.active) || 0,
    };
  } catch {
    return undefined;
  }
}

export async function registerInstall(deviceId: string): Promise<void> {
  await request('/v1/install', 'POST', { device_id: deviceId });
}

export async function registerAccountCreate(deviceId: string): Promise<void> {
  await request('/v1/account/create', 'POST', { device_id: deviceId });
}

export async function registerAccountDelete(deviceId: string): Promise<void> {
  await request('/v1/account/delete', 'POST', { device_id: deviceId });
}

async function request(
  path: string,
  method: 'GET' | 'POST',
  body?: Record<string, unknown>,
): Promise<unknown> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${STATS_BASE}${path}`, {
      method,
      headers: {
        'x-api-key': STATS_API_KEY,
        'Content-Type': 'application/json',
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Novagram statistics request failed: ${response.status}`);
    }

    return await response.json();
  } finally {
    clearTimeout(timeoutId);
  }
}

function generateDeviceId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  // Fallback for environments without crypto.randomUUID.
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
