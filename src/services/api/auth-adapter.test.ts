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
    const { resolveAuthMode } = await import('./auth-adapter');
    await expect(resolveAuthMode()).resolves.toMatchObject({
      mode: 'demo',
      effectiveMode: 'demo',
      fallbackUsed: false,
    });
  });

  it('falls back to demo when BFF reports NOT_CONFIGURED', async () => {
    vi.stubEnv('VITE_AUTH_MODE', 'bff');
    vi.stubEnv('VITE_API_BASE_URL', 'http://localhost:3001');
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

  it('falls back to demo when BFF is unreachable', async () => {
    vi.stubEnv('VITE_AUTH_MODE', 'bff');
    vi.stubEnv('VITE_API_BASE_URL', 'http://localhost:3001');
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    const { resolveAuthMode } = await import('./auth-adapter');
    await expect(resolveAuthMode()).resolves.toMatchObject({
      mode: 'bff',
      effectiveMode: 'demo',
      fallbackUsed: true,
      bffStatus: 'NETWORK_ERROR',
    });
  });
});
