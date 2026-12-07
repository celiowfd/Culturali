import { afterEach, describe, expect, it, vi } from 'vitest';

describe('resolveAuthMode', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.resetModules();
    vi.restoreAllMocks();
  });

  it('returns demo by default', async () => {
    vi.stubEnv('VITE_AUTH_MODE', 'demo');
    vi.stubEnv('VITE_APP_ENV', 'local');
    const { resolveAuthMode } = await import('./auth-adapter');
    await expect(resolveAuthMode()).resolves.toMatchObject({
      mode: 'demo',
      effectiveMode: 'demo',
      fallbackUsed: false,
    });
  });

  it('falls back to demo when BFF reports NOT_CONFIGURED (local/dev)', async () => {
    vi.stubEnv('VITE_AUTH_MODE', 'bff');
    vi.stubEnv('VITE_API_BASE_URL', 'http://localhost:3001');
    vi.stubEnv('VITE_APP_ENV', 'local');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ status: 'ok', database: 'connected', auth: 'NOT_CONFIGURED', time: 'now' }),
    }));
    const { resolveAuthMode } = await import('./auth-adapter');
    await expect(resolveAuthMode()).resolves.toMatchObject({
      mode: 'bff',
      effectiveMode: 'demo',
      fallbackUsed: true,
      bffStatus: 'NOT_CONFIGURED',
    });
  });

  it('falls back to demo when BFF is unreachable (local/dev)', async () => {
    vi.stubEnv('VITE_AUTH_MODE', 'bff');
    vi.stubEnv('VITE_API_BASE_URL', 'http://localhost:3001');
    vi.stubEnv('VITE_APP_ENV', 'local');
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    const { resolveAuthMode } = await import('./auth-adapter');
    await expect(resolveAuthMode()).resolves.toMatchObject({
      mode: 'bff',
      effectiveMode: 'demo',
      fallbackUsed: true,
      bffStatus: 'NETWORK_ERROR',
    });
  });

  it('fails closed in staging when BFF is NOT_CONFIGURED', async () => {
    vi.stubEnv('VITE_AUTH_MODE', 'bff');
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.example.test');
    vi.stubEnv('VITE_APP_ENV', 'staging');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ status: 'ok', database: 'connected', auth: 'NOT_CONFIGURED', time: 'now' }),
    }));
    const { resolveAuthMode } = await import('./auth-adapter');
    await expect(resolveAuthMode()).resolves.toMatchObject({
      mode: 'bff',
      effectiveMode: 'blocked',
      fallbackUsed: false,
      bffStatus: 'NOT_CONFIGURED',
    });
  });

  it('fails closed in production when BFF is unreachable', async () => {
    vi.stubEnv('VITE_AUTH_MODE', 'bff');
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.example.test');
    vi.stubEnv('VITE_APP_ENV', 'production');
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    const { resolveAuthMode } = await import('./auth-adapter');
    await expect(resolveAuthMode()).resolves.toMatchObject({
      mode: 'bff',
      effectiveMode: 'blocked',
      fallbackUsed: false,
      bffStatus: 'NETWORK_ERROR',
    });
  });

  it('blocks explicit demo mode in staging (fail-closed)', async () => {
    vi.stubEnv('VITE_AUTH_MODE', 'demo');
    vi.stubEnv('VITE_APP_ENV', 'staging');
    const { resolveAuthMode } = await import('./auth-adapter');
    await expect(resolveAuthMode()).resolves.toMatchObject({
      mode: 'demo',
      effectiveMode: 'blocked',
      fallbackUsed: false,
    });
  });

  it('blocks explicit demo mode in production (fail-closed)', async () => {
    vi.stubEnv('VITE_AUTH_MODE', 'demo');
    vi.stubEnv('VITE_APP_ENV', 'production');
    const { resolveAuthMode } = await import('./auth-adapter');
    await expect(resolveAuthMode()).resolves.toMatchObject({
      mode: 'demo',
      effectiveMode: 'blocked',
      fallbackUsed: false,
    });
  });
});
