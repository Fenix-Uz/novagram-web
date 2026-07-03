import { CHAT_LOCK_IDB_STORE } from './browser/idb';

const SALT_KEY = 'salt';
const HASH_KEY = 'masterHash';
const SALT_BYTES = 32;

let isMasterCached = false;

// Sync flag usable for startup gating without awaiting IDB
export function getIsMasterCached() {
  return isMasterCached;
}

export async function setupMaster(code: string) {
  const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const hash = await hashWithSalt(code, salt);

  await Promise.all([
    CHAT_LOCK_IDB_STORE.set(SALT_KEY, Array.from(salt)),
    CHAT_LOCK_IDB_STORE.set(HASH_KEY, Array.from(new Uint8Array(hash))),
  ]);

  isMasterCached = true;
}

export async function verifyMaster(code: string) {
  const [saltArray, storedHashArray] = await Promise.all([
    CHAT_LOCK_IDB_STORE.get<number[]>(SALT_KEY),
    CHAT_LOCK_IDB_STORE.get<number[]>(HASH_KEY),
  ]);

  if (!saltArray || !storedHashArray) {
    return false;
  }

  const inputHash = await hashWithSalt(code, new Uint8Array(saltArray));
  return areBuffersEqual(inputHash, new Uint8Array(storedHashArray).buffer);
}

export async function hasMaster() {
  const storedHash = await CHAT_LOCK_IDB_STORE.get<number[]>(HASH_KEY);
  isMasterCached = Boolean(storedHash);
  return isMasterCached;
}

export async function removeMaster() {
  await CHAT_LOCK_IDB_STORE.delMany([SALT_KEY, HASH_KEY]);
  isMasterCached = false;
}

function hashWithSalt(code: string, salt: Uint8Array) {
  const saltHex = bytesToHex(salt);
  return crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${saltHex}${code}`));
}

// Non-constant-time comparison. Safe here because an attacker with JS runtime access already
// controls the environment and can read the stored hash directly. Do not reuse for
// server-side or network comparisons where timing side-channels matter.
function areBuffersEqual(a: ArrayBuffer, b: ArrayBuffer) {
  if (a.byteLength !== b.byteLength) {
    return false;
  }

  const aBytes = new Uint8Array(a);
  const bBytes = new Uint8Array(b);
  for (let i = 0; i < aBytes.length; i++) {
    if (aBytes[i] !== bBytes[i]) {
      return false;
    }
  }

  return true;
}

function bytesToHex(bytes: Uint8Array) {
  return Array.from(bytes).map((byte) => byte.toString(16).padStart(2, '0')).join('');
}
