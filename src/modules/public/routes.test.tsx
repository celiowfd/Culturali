// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { PublicShell } from './PublicShell';

afterEach(() => cleanup());

function renderShell(path = '/') {
  return render(
    <MemoryRouter
      initialEntries={[path]}
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <Routes>
        <Route path="/" element={<PublicShell />}>
          <Route index element={<p>Conteúdo público</p>} />
          <Route path="agenda" element={<p>Agenda</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe('navegação do Website público', () => {
  it('usa rotas nuas e não mantém links /publico', () => {
    renderShell();
    const links = screen.getAllByRole('link').map((link) => link.getAttribute('href'));
    expect(links.length).toBeGreaterThan(0);
    expect(links.some((href) => href?.startsWith('/publico'))).toBe(false);
    expect(links).toContain('/agenda');
    expect(links).toContain('/cadastro');
    expect(links).toContain('/app');
  });

  it('define o título da home e mantém o aviso de demonstração', () => {
    renderShell();
    expect(document.title).toBe('Culturali — Onde a cultura acontece');
    expect(screen.getByText(/Website público demonstrativo/i)).toBeTruthy();
  });
});
