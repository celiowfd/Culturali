import { describe, expect, it } from 'vitest';
import { analyzeFit } from './utils';

describe('analyzeFit', () => {
  it('produz pontuação determinística e alta para temas e perfil alinhados', () => {
    const edital = 'Fomento à música e circulação de shows autorais. Anexar planilha orçamentária.';
    const perfil = 'João Silva, MEI em Oliveira/MG, 8 anos de trajetória musical e portfólio de oficinas.';
    const first = analyzeFit(edital, perfil);
    const second = analyzeFit(edital, perfil);

    expect(first).toEqual(second);
    expect(first.score).toBeGreaterThanOrEqual(80);
    expect(first.score).toBeLessThanOrEqual(96);
    expect(first.missing).toContain('Planilha orçamentária');
    expect(first.label).toContain('estimativa');
  });

  it('reduz a pontuação quando não há interseção temática', () => {
    const high = analyzeFit('música e cultura para editais', 'música, portfólio e MEI');
    const low = analyzeFit('música e cultura para editais', 'informática e engenharia');
    expect(low.score).toBeLessThan(high.score);
  });
});
