import { afterEach, describe, expect, it, vi } from 'vitest';

describe('api config', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('defaults to demo mode when unset', async () => {
    vi.stubEnv('VITE_AUTH_MODE', '');
    vi.stubEnv('VITE_API_BASE_URL', '');
    const mod = await import('./config');
    expect(mod.AUTH_MODE).toBe('demo');
    expect(mod.DEMO_MODE).toBe(true);
    expect(mod.API_BASE_URL).toBe('');
    expect(mod.apiUrl('/api/v1/health')).toBe('/api/v1/health');
  });

  it('enables bff mode only when explicitly configured', async () => {
    vi.stubEnv('VITE_AUTH_MODE', 'bff');
    vi.stubEnv('VITE_API_BASE_URL', 'http://localhost:3001/');
    const mod = await import('./config');
    expect(mod.AUTH_MODE).toBe('bff');
    expect(mod.DEMO_MODE).toBe(false);
    expect(mod.API_BASE_URL).toBe('http://localhost:3001');
    expect(mod.apiUrl('api/v1/health')).toBe('http://localhost:3001/api/v1/health');
  });
});
