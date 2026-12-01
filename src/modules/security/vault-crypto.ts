// Criptografia do cofre local — WebCrypto (AES-GCM + PBKDF2).
// A frase secreta nunca é armazenada. A chave derivada vive apenas em memória
// e é descartada ao bloquear a página/aba. Demonstração: sem recuperação,
// sem sincronização e sem servidor de segredos.

export const MIN_PASSPHRASE_LENGTH = 10;

export const VAULT_KDF = {
  name: 'PBKDF2',
  hash: 'SHA-256',
  iterations: 210_000,
  keyLength: 256,
  cipher: 'AES-GCM',
  ivBytes: 12,
  saltBytes: 16,
} as const;

export interface EncryptedPayload {
  iv: string;
  data: string;
}

function getCrypto(): Crypto {
  if (typeof globalThis.crypto === 'undefined' || !globalThis.crypto.subtle) {
    throw new Error('WebCrypto indisponível neste navegador.');
  }
  return globalThis.crypto;
}

export function toBase64(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

export function fromBase64(value: string): Uint8Array {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

export function randomBase64(length: number): string {
  const bytes = new Uint8Array(length);
  getCrypto().getRandomValues(bytes);
  return toBase64(bytes);
}

export async function deriveVaultKey(
  passphrase: string,
  saltBase64: string,
  iterations: number = VAULT_KDF.iterations,
): Promise<CryptoKey> {
  const crypto = getCrypto();
  const material = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(passphrase.normalize('NFC')),
    VAULT_KDF.name,
    false,
    ['deriveKey'],
  );
  return crypto.subtle.deriveKey(
    {
      name: VAULT_KDF.name,
      salt: fromBase64(saltBase64) as unknown as BufferSource,
      iterations,
      hash: VAULT_KDF.hash,
    },
    material,
    { name: VAULT_KDF.cipher, length: VAULT_KDF.keyLength },
    false,
    ['encrypt', 'decrypt'],
  );
}

export async function encryptText(key: CryptoKey, plaintext: string): Promise<EncryptedPayload> {
  const crypto = getCrypto();
  const iv = new Uint8Array(VAULT_KDF.ivBytes);
  crypto.getRandomValues(iv);
  const data = await crypto.subtle.encrypt(
    { name: VAULT_KDF.cipher, iv },
    key,
    new TextEncoder().encode(plaintext),
  );
  return {
    iv: toBase64(iv),
    data: toBase64(new Uint8Array(data)),
  };
}

export async function decryptText(key: CryptoKey, payload: EncryptedPayload): Promise<string> {
  const crypto = getCrypto();
  const plaintext = await crypto.subtle.decrypt(
    { name: VAULT_KDF.cipher, iv: fromBase64(payload.iv) as unknown as BufferSource },
    key,
    fromBase64(payload.data) as unknown as BufferSource,
  );
  return new TextDecoder().decode(plaintext);
}

const VERIFIER_TEXT = 'culturali-vault-verifier-v1';

export async function createVaultVerifier(key: CryptoKey): Promise<EncryptedPayload> {
  return encryptText(key, VERIFIER_TEXT);
}

export async function verifyVaultKey(key: CryptoKey, verifier: EncryptedPayload): Promise<boolean> {
  try {
    const value = await decryptText(key, verifier);
    return value === VERIFIER_TEXT;
  } catch {
    return false;
  }
}

export interface PassphraseStrength {
  score: 0 | 1 | 2 | 3 | 4;
  label: 'Muito fraca' | 'Fraca' | 'Razoável' | 'Boa' | 'Forte';
  hints: string[];
}

export function passphraseStrength(passphrase: string): PassphraseStrength {
  const hints: string[] = [];
  let score = 0;

  if (passphrase.length >= MIN_PASSPHRASE_LENGTH) score += 1;
  else hints.push(`Use ao menos ${MIN_PASSPHRASE_LENGTH} caracteres.`);

  if (passphrase.length >= 14) score += 1;
  else hints.push('Prefira 14 caracteres ou mais.');

  if (/[a-z]/.test(passphrase) && /[A-Z]/.test(passphrase)) score += 1;
  else hints.push('Combine letras maiúsculas e minúsculas.');

  if (/[0-9]/.test(passphrase)) score += 1;
  else hints.push('Inclua números.');

  if (/[^A-Za-z0-9]/.test(passphrase)) score += 1;
  else hints.push('Inclua símbolos.');

  if (passphrase.length === 0) hints.unshift('Defina uma frase secreta.');

  const bounded = Math.min(4, score) as 0 | 1 | 2 | 3 | 4;
  const labels: Record<0 | 1 | 2 | 3 | 4, PassphraseStrength['label']> = {
    0: 'Muito fraca',
    1: 'Fraca',
    2: 'Razoável',
    3: 'Boa',
    4: 'Forte',
  };

  return { score: bounded, label: labels[bounded], hints };
}
