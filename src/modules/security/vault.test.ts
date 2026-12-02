// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { webcrypto } from 'node:crypto';
import { createVaultRepository, VAULT_STORAGE_KEY, VaultError } from './vault';

function createLocalStorageMock(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

describe('vault local', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', createLocalStorageMock());
    vi.stubGlobal('crypto', webcrypto);
    localStorage.removeItem(VAULT_STORAGE_KEY);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('cria, bloqueia, desbloqueia e revela segredo com metadados legíveis apenas', async () => {
    const vault = createVaultRepository(localStorage);
    await vault.create('frase-secreta-demo-2026');

    const created = await vault.addSecret({
      label: 'API fictícia',
      category: 'api',
      value: 'sk-demo-nao-real',
      username: 'usuario-demo',
      note: 'apenas teste',
    });

    expect(created.label).toBe('API fictícia');
    expect(vault.isUnlocked()).toBe(true);
    expect(vault.listSecrets()).toHaveLength(1);

    const raw = localStorage.getItem(VAULT_STORAGE_KEY);
    expect(raw).toBeTruthy();
    expect(raw).not.toContain('sk-demo-nao-real');
    expect(raw).not.toContain('usuario-demo');
    expect(raw).not.toContain('frase-secreta-demo-2026');
    expect(raw).toContain('API fictícia');

    vault.lock();
    expect(vault.isUnlocked()).toBe(false);
    await expect(vault.revealSecret(created.id)).rejects.toBeInstanceOf(VaultError);

    await vault.unlock('frase-secreta-demo-2026');
    const payload = await vault.revealSecret(created.id);
    expect(payload.value).toBe('sk-demo-nao-real');
    expect(payload.username).toBe('usuario-demo');
  });

  it('rejeita frase incorreta e remove segredo', async () => {
    const vault = createVaultRepository(localStorage);
    await vault.create('frase-secreta-demo-2026');
    const secret = await vault.addSecret({
      label: 'Credencial fictícia',
      category: 'credencial',
      value: 'valor-demo',
    });

    vault.lock();
    await expect(vault.unlock('frase-errada')).rejects.toMatchObject({ code: 'invalid-passphrase' });

    await vault.unlock('frase-secreta-demo-2026');
    await vault.removeSecret(secret.id);
    expect(vault.listSecrets()).toHaveLength(0);
  });

  it('impede criação duplicada e frase fraca', async () => {
    const vault = createVaultRepository(localStorage);
    await vault.create('frase-secreta-demo-2026');
    vault.lock();
    await expect(vault.create('outra-frase-demo-2026')).rejects.toMatchObject({ code: 'already-exists' });

    const fresh = createVaultRepository(createLocalStorageMock());
    await expect(fresh.create('curta')).rejects.toMatchObject({ code: 'weak-passphrase' });
  });
});
