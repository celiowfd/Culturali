// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, renderHook } from '@testing-library/react';
import { DemoAuthProvider, resolveDemoRole, useDemoAuth } from './demo-auth';

const mocks = vi.hoisted(() => ({
  resolveAuthMode: vi.fn(),
  getFirebaseIdToken: vi.fn(),
  getSessionContext: vi.fn(),
}));
vi.mock('@/services/api/auth-adapter', () => ({ resolveAuthMode: mocks.resolveAuthMode }));
vi.mock('@/services/auth/firebase-client', () => ({ getFirebaseIdToken: mocks.getFirebaseIdToken }));
vi.mock('@/services/api/bff', () => ({ getSessionContext: mocks.getSessionContext }));

const STORAGE_KEY = 'culturali.demo.session.v1';
const ADMIN = 'admin@culturali.org';

function serverRole(role: string) {
  mocks.getSessionContext.mockResolvedValue({
    context: { userId: 'u-1', firebaseUid: 'uid-1', role },
    profile: { displayName: 'Maria', email: 'maria@example.invalid' },
  });
}

const renderAuth = () => renderHook(() => useDemoAuth(), { wrapper: DemoAuthProvider }).result;

beforeEach(() => {
  vi.resetAllMocks();
  window.sessionStorage.clear();
  mocks.resolveAuthMode.mockResolvedValue({ mode: 'bff', effectiveMode: 'bff', fallbackUsed: false, reason: '' });
  mocks.getFirebaseIdToken.mockResolvedValue('id-token');
});
afterEach(() => cleanup());

describe('papel da sessão', () => {
  it('na demonstração, só o e-mail convencionado abre como Admin master', () => {
    expect(resolveDemoRole(ADMIN)).toBe('SUPER_ADMIN');
    expect(resolveDemoRole('admin@gmail.com')).toBe('AGENTE');
  });

  it('no modo BFF, usa identidade e papel do servidor e ignora o e-mail digitado', async () => {
    serverRole('AGENTE');
    const auth = renderAuth();
    await act(async () => void (await auth.current.signIn(ADMIN)));

    expect(mocks.getSessionContext).toHaveBeenCalledWith('id-token');
    expect(auth.current.session?.user).toMatchObject({ email: 'maria@example.invalid', role: 'AGENTE' });
    expect(window.sessionStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it.each([
    ['o token não está disponível', () => mocks.getFirebaseIdToken.mockRejectedValue(new Error('sem token'))],
    ['o papel é desconhecido', () => serverRole('DONO')],
  ])('no modo BFF, não abre sessão quando %s', async (_caso, arrange) => {
    arrange();
    const auth = renderAuth();
    await act(async () => {
      await expect(auth.current.signIn(ADMIN)).rejects.toThrow();
    });
    expect(auth.current.session).toBeNull();
  });

  it('descarta sessão BFF forjada no sessionStorage', () => {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify({
      token: 'x', user: { name: 'X', email: ADMIN, role: 'SUPER_ADMIN' }, auth: { mode: 'bff', effectiveMode: 'bff' },
    }));
    expect(renderAuth().current.session).toBeNull();
  });
});
