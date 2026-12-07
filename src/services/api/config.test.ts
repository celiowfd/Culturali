import { afterEach, describe, expect, it, vi } from 'vitest';

describe('api config', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('defaults to demo mode when unset', async () => {
    vi.stubEnv('VITE_AUTH_MODE', '');
    vi.stubEnv('VITE_API_BASE_URL', '');
    vi.stubEnv('VITE_APP_ENV', '');
    const mod = await import('./config');
    expect(mod.AUTH_MODE).toBe('demo');
    expect(mod.DEMO_MODE).toBe(true);
    expect(mod.API_BASE_URL).toBe('');
    expect(mod.apiUrl('/api/v1/health')).toBe('/api/v1/health');
  });

  it('enables bff mode only when explicitly configured', async () => {
    vi.stubEnv('VITE_AUTH_MODE', 'bff');
    vi.stubEnv('VITE_API_BASE_URL', 'http://localhost:3001/');
    vi.stubEnv('VITE_APP_ENV', 'local');
    const mod = await import('./config');
    expect(mod.AUTH_MODE).toBe('bff');
    expect(mod.DEMO_MODE).toBe(false);
    expect(mod.STRICT_AUTH_ENV).toBe(false);
    expect(mod.API_BASE_URL).toBe('http://localhost:3001');
    expect(mod.apiUrl('api/v1/health')).toBe('http://localhost:3001/api/v1/health');
  });

  it('marks staging/production as strict (no demo fallback)', async () => {
    vi.stubEnv('VITE_AUTH_MODE', 'bff');
    vi.stubEnv('VITE_APP_ENV', 'staging');
    const mod = await import('./config');
    expect(mod.APP_ENV).toBe('staging');
    expect(mod.STRICT_AUTH_ENV).toBe(true);
    expect(mod.DEMO_FALLBACK_ENABLED).toBe(false);
  });

  it('treats production as strict', async () => {
    vi.stubEnv('VITE_AUTH_MODE', 'bff');
    vi.stubEnv('VITE_APP_ENV', 'production');
    const mod = await import('./config');
    expect(mod.APP_ENV).toBe('production');
    expect(mod.STRICT_AUTH_ENV).toBe(true);
    expect(mod.DEMO_FALLBACK_ENABLED).toBe(false);
  });
});
