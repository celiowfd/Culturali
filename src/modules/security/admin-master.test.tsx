// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { DemoAuthProvider, RequireAdminMaster, RequireDemoSession } from '@/app/demo-auth';
import { AuditPage } from '@/modules/security/AuditPage';
import { VaultPage } from '@/modules/security/VaultPage';
import { AUDIT_STORAGE_KEY } from '@/modules/security/audit';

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

beforeEach(() => {
  Object.defineProperty(window, 'localStorage', { value: createLocalStorageMock(), configurable: true });
  window.sessionStorage.clear();
  window.localStorage.clear();
});

afterEach(() => cleanup());

function renderAdminRoute(initialEntry: string, email: string) {
  window.sessionStorage.setItem(
    'culturali.demo.session.v1',
    JSON.stringify({
      token: 'demo_test',
      user: {
        name: email === 'admin@culturali.org' ? 'Admin' : 'Agente',
        email,
        role: email === 'admin@culturali.org' ? 'SUPER_ADMIN' : 'AGENTE',
        roleLabel: email === 'admin@culturali.org' ? 'Admin master (demo)' : 'Agente cultural (demo)',
      },
      issuedAt: '2026-12-01T12:00:00.000Z',
    }),
  );

  return render(
    <DemoAuthProvider>
      <MemoryRouter
        initialEntries={[initialEntry]}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <Routes>
          <Route
            path="/app"
            element={
              <RequireDemoSession>
                <p>Painel</p>
              </RequireDemoSession>
            }
          />
          <Route
            path="/app/admin/auditoria"
            element={
              <RequireDemoSession>
                <RequireAdminMaster>
                  <AuditPage />
                </RequireAdminMaster>
              </RequireDemoSession>
            }
          />
          <Route
            path="/app/admin/cofre"
            element={
              <RequireDemoSession>
                <RequireAdminMaster>
                  <VaultPage />
                </RequireAdminMaster>
              </RequireDemoSession>
            }
          />
        </Routes>
      </MemoryRouter>
    </DemoAuthProvider>,
  );
}

describe('Admin master (demo)', () => {
  it('bloqueia agente comum e registra acesso negado', async () => {
    renderAdminRoute('/app/admin/auditoria', 'agente@culturali.demo');
    expect(await screen.findByText(/Área do Admin master/i)).toBeTruthy();
    // aguarda flush da gravação assíncrona de auditoria
    await new Promise((resolve) => setTimeout(resolve, 20));
    const raw = window.localStorage.getItem(AUDIT_STORAGE_KEY);
    expect(raw).toContain('ACCESS_DENIED');
  });

  it('permite Admin master acessar auditoria e cofre', async () => {
    renderAdminRoute('/app/admin/auditoria', 'admin@culturali.org');
    expect(await screen.findByRole('heading', { name: /^Auditoria$/i })).toBeTruthy();

    cleanup();
    renderAdminRoute('/app/admin/cofre', 'admin@culturali.org');
    expect(await screen.findByRole('heading', { name: /Cofre de segredos/i })).toBeTruthy();
  });
});
