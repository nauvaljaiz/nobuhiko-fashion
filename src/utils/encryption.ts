/**
 * Real Web Crypto API AES-256-GCM encryption module for protecting
 * customer PII (WhatsApp number, shipping address, payment reference)
 * before storing in Firestore or browser persistence.
 */

export interface EncryptedEnvelope {
  ciphertext: string;
  iv: string;
  algorithm: 'AES-256-GCM';
}

const SALT_BYTES = new Uint8Array([
  75, 111, 104, 97, 114, 117, 65, 116, 101, 108, 105, 101, 114, 50, 48, 50,
]);

function toBase64(bytes: Uint8Array): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(bytes).toString('base64');
  }
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary);
}

function fromBase64(base64: string): Uint8Array {
  if (typeof Buffer !== 'undefined') {
    return new Uint8Array(Buffer.from(base64, 'base64'));
  }
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function deriveAesKey(passphraseSeed: string): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const baseKey = await globalThis.crypto.subtle.importKey(
    'raw',
    encoder.encode(passphraseSeed),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );

  return globalThis.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: SALT_BYTES,
      iterations: 100000,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptSensitivePayload(
  payload: unknown,
  userKeySeed: string
): Promise<EncryptedEnvelope> {
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveAesKey(`koharu-vault:${userKeySeed}`);
  const encoded = new TextEncoder().encode(JSON.stringify(payload));
  const encryptedBuffer = await globalThis.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    encoded
  );

  return {
    ciphertext: toBase64(new Uint8Array(encryptedBuffer)),
    iv: toBase64(iv),
    algorithm: 'AES-256-GCM',
  };
}

export async function decryptSensitivePayload<T>(
  envelope: EncryptedEnvelope,
  userKeySeed: string
): Promise<T> {
  const key = await deriveAesKey(`koharu-vault:${userKeySeed}`);
  const iv = fromBase64(envelope.iv);
  const cipherBytes = fromBase64(envelope.ciphertext);
  const decryptedBuffer = await globalThis.crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: new Uint8Array(iv) },
    key,
    new Uint8Array(cipherBytes)
  );
  const jsonText = new TextDecoder().decode(decryptedBuffer);
  return JSON.parse(jsonText) as T;
}
