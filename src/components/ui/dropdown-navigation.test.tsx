// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { LayoutDashboard } from 'lucide-react';
import { DropdownNavigation } from './dropdown-navigation';
import type { NavItem } from './dropdown-navigation';

afterEach(() => cleanup());

const navItems: NavItem[] = [
  {
    id: 'plataforma',
    label: 'Plataforma',
    subMenus: [
      {
        title: 'Módulos',
        items: [{ label: 'Dashboard', description: 'Panorama', icon: LayoutDashboard }],
      },
    ],
  },
  { id: 'busca', label: 'Busca' },
];

describe('DropdownNavigation', () => {
  it('abre e fecha o submenu pelo clique e pelo Escape', () => {
    render(<DropdownNavigation navItems={navItems} />);
    const trigger = screen.getByRole('button', { name: /plataforma/i });

    expect(trigger.getAttribute('aria-expanded')).toBe('false');

    fireEvent.click(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByRole('menuitem', { name: /dashboard/i })).toBeTruthy();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('emite a seleção de itens sem submenu', () => {
    let selected = '';
    render(<DropdownNavigation navItems={navItems} onSelect={(item) => { selected = item.label; }} />);

    fireEvent.click(screen.getByRole('link', { name: 'Busca' }));
    expect(selected).toBe('Busca');
  });
});
