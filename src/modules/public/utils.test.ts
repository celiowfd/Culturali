import { describe, expect, it } from 'vitest';
import { PUBLIC_AGENTS, PUBLIC_EVENTS, PUBLIC_OPPORTUNITIES } from './data';
import {
  filterAgents,
  filterEvents,
  filterOpportunities,
  formatEventDate,
  getCalendarCells,
  normalizeText,
} from './utils';

const baseFilters = { city: 'Todas' as const, category: 'Todas' as const, query: '' };

describe('utilitários da superfície pública', () => {
  it('normaliza acentos e caixa para busca', () => {
    expect(normalizeText('Percussão e Memória')).toBe('percussao e memoria');
  });

  it('filtra eventos por cidade, categoria e termo', () => {
    expect(filterEvents(PUBLIC_EVENTS, { ...baseFilters, city: 'Oliveira/MG' })).toHaveLength(3);
    expect(filterEvents(PUBLIC_EVENTS, { ...baseFilters, category: 'Teatro' })).toHaveLength(1);
    expect(filterEvents(PUBLIC_EVENTS, { ...baseFilters, query: 'percussao' })[0].id).toBe('evt-percussao');
  });

  it('filtra agentes por termo sem exigir acento', () => {
    const result = filterAgents(PUBLIC_AGENTS, { ...baseFilters, query: 'tradicional' });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((agent) => agent.area === 'Cultura tradicional')).toBe(true);
  });

  it('considera oportunidades nacionais em qualquer cidade', () => {
    expect(filterOpportunities(PUBLIC_OPPORTUNITIES, { ...baseFilters, city: 'São Paulo/SP' })).toHaveLength(3);
  });

  it('gera um calendário estável de 42 células começando na segunda', () => {
    const cells = getCalendarCells(2026, 10);
    expect(cells).toHaveLength(42);
    expect(cells[0].iso).toBe('2026-10-26');
    expect(cells.some((cell) => cell.iso === '2026-11-01')).toBe(true);
    expect(cells.filter((cell) => cell.inMonth)).toHaveLength(30);
  });

  it('formata data e hora para exibição', () => {
    expect(formatEventDate('2026-11-28', '19:00')).toBe('28 NOV · 19:00');
  });
});
