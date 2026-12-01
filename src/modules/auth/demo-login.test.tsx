// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { DemoAuthProvider, RequireDemoSession } from '@/app/demo-auth';
import { DemoLoginPage } from './DemoLoginPage';

const STORAGE_KEY = 'culturali.demo.session.v1';

beforeEach(() => window.sessionStorage.clear());
afterEach(() => cleanup());

function renderRoutes(initialEntry: string) {
  return render(
    <DemoAuthProvider>
      <MemoryRouter
        initialEntries={[initialEntry]}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <Routes>
          <Route path="/login" element={<DemoLoginPage />} />
          <Route
            path="/app"
            element={
              <RequireDemoSession>
                <p>Área autenticada</p>
              </RequireDemoSession>
            }
          />
        </Routes>
      </MemoryRouter>
    </DemoAuthProvider>,
  );
}

describe('acesso demonstrativo', () => {
  it('redireciona visitante sem sessão para o login', async () => {
    renderRoutes('/app');
    expect(await screen.findByRole('heading', { name: /entrar no culturali/i })).toBeTruthy();
  });

  it('valida e-mail e senha antes de criar a sessão', async () => {
    renderRoutes('/login');
    fireEvent.click(screen.getByRole('button', { name: /entrar na demonstração/i }));

    expect(await screen.findByText('Informe um e-mail válido.')).toBeTruthy();
    expect(screen.getByText('Use ao menos 6 caracteres.')).toBeTruthy();
    expect(window.sessionStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('cria sessão local, redireciona e persiste apenas no sessionStorage', async () => {
    renderRoutes('/app');

    fireEvent.change(await screen.findByLabelText(/e-mail/i), {
      target: { value: 'maria@exemplo.com' },
    });
    fireEvent.change(screen.getByLabelText(/senha/i), {
      target: { value: 'demonstracao' },
    });
    fireEvent.click(screen.getByRole('button', { name: /entrar na demonstração/i }));

    expect(await screen.findByText('Área autenticada')).toBeTruthy();

    const stored = window.sessionStorage.getItem(STORAGE_KEY);
    expect(stored).toContain('maria@exemplo.com');
    expect(stored).toContain('demo_');
    expect(stored).not.toContain('demonstracao');
  });
});
