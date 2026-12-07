import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiClientError, apiRequest } from './client';

describe('apiRequest', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('sends JSON and bearer token', async () => {
    vi.stubEnv('VITE_API_BASE_URL', '');
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ ok: true }),
    });
    vi.stubGlobal('fetch', fetchMock);

    // Reimporta para pegar env stubada no modulo de config.
    vi.resetModules();
    const { apiRequest: apiRequestFresh } = await import('./client');
    const result = await apiRequestFresh<{ ok: boolean }>('/api/v1/me', {
      method: 'GET',
      token: 'token-123',
    });

    expect(result).toEqual({ ok: true });
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('/api/v1/me');
    expect((init.headers as Headers).get('Authorization')).toBe('Bearer token-123');
  });

  it('throws ApiClientError with code and message', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 503,
        text: async () => JSON.stringify({ error: { code: 'AUTH_NOT_CONFIGURED', message: 'nope' } }),
      }),
    );

    await expect(apiRequest('/api/v1/health')).rejects.toMatchObject({
      name: 'ApiClientError',
      status: 503,
      code: 'AUTH_NOT_CONFIGURED',
      message: 'nope',
    } satisfies Partial<ApiClientError>);
  });

  it('maps network failures', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    await expect(apiRequest('/api/v1/health')).rejects.toMatchObject({
      code: 'NETWORK_ERROR',
      status: 0,
    });
  });
});
