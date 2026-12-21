const PBKDF2_ITERATIONS = 250000;
const VAULT_META_VERSION = 'v1-aes256gcm-pbkdf2';

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function toBase64(bytes) {
  let binary = '';
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  for (let i = 0; i < arr.length; i++) {
    binary += String.fromCharCode(arr[i]);
  }
  return window.btoa(binary);
}

function fromBase64(b64) {
  const binary = window.atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function generateVaultSalt() {
  const salt = new Uint8Array(16);
  window.crypto.getRandomValues(salt);
  return toBase64(salt);
}

export async function deriveVaultKey(passphrase, saltBase64) {
  const saltBytes = fromBase64(saltBase64);
  const baseKey = await window.crypto.subtle.importKey(
    'raw',
    encoder.encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  return window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: saltBytes,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptVaultPayload(cryptoKey, plainText) {
  const iv = new Uint8Array(12);
  window.crypto.getRandomValues(iv);

  const cipherBuffer = await window.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    cryptoKey,
    encoder.encode(plainText)
  );

  return {
    version: VAULT_META_VERSION,
    alg: 'AES-256-GCM',
    iv: toBase64(iv),
    ciphertext: toBase64(cipherBuffer),
  };
}

export async function decryptVaultPayload(cryptoKey, envelope) {
  if (!envelope?.iv || !envelope?.ciphertext) {
    throw new Error('Invalid encrypted vault payload');
  }

  const iv = fromBase64(envelope.iv);
  const cipherBytes = fromBase64(envelope.ciphertext);

  const plainBuffer = await window.crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    cryptoKey,
    cipherBytes
  );

  return decoder.decode(plainBuffer);
}
