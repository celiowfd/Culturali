import { afterEach, describe, expect, it, vi } from 'vitest';

describe('firebase config skeleton', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('reports NOT_CONFIGURED when env is missing', async () => {
    vi.stubEnv('VITE_FIREBASE_API_KEY', '');
    vi.stubEnv('VITE_FIREBASE_AUTH_DOMAIN', '');
    vi.stubEnv('VITE_FIREBASE_PROJECT_ID', '');
    const mod = await import('./firebase-client');
    expect(mod.getFirebaseClientState()).toMatchObject({ status: 'NOT_CONFIGURED' });
  });

  it('reports SDK_NOT_INSTALLED when public config exists but SDK is not integrated', async () => {
    vi.stubEnv('VITE_FIREBASE_API_KEY', 'AIza-test');
    vi.stubEnv('VITE_FIREBASE_AUTH_DOMAIN', 'demo.firebaseapp.com');
    vi.stubEnv('VITE_FIREBASE_PROJECT_ID', 'demo-project');
    const mod = await import('./firebase-client');
    expect(mod.getFirebaseClientState()).toMatchObject({ status: 'SDK_NOT_INSTALLED' });
    await expect(mod.getFirebaseIdToken()).rejects.toMatchObject({ code: 'SDK_NOT_INSTALLED' });
  });
});
