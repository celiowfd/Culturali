import { describe, expect, it } from 'vitest';
import { DEMO_NOTICE } from './agent';
import { createDemoAnalysis, formatDemoMessage } from './demo';

describe('resposta demonstrativa do Chiquitinho', () => {
  it('nunca inventa score nem modelo', () => {
    const analysis = createDemoAnalysis('Analisar um edital');
    expect(analysis.fit_score).toBeNull();
    expect(analysis.confidence).toBe('insufficient_data');
    expect(analysis.requires_human_review).toBe(true);
    expect(analysis.warnings).toContain(DEMO_NOTICE);
    expect(analysis.evidence_references).toHaveLength(1);
    expect(analysis.criteria).toContain('Território');
  });

  it('varia apenas o conteúdo determinístico conforme a intenção', () => {
    const edital = createDemoAnalysis('Analisar edital');
    const portfolio = createDemoAnalysis('Melhorar portfólio');
    expect(edital.summary).not.toBe(portfolio.summary);
    expect(portfolio.recommendations.join(' ')).toContain('direitos');
  });

  it('formata recomendações e pendências sem ocultar a revisão humana', () => {
    const text = formatDemoMessage(createDemoAnalysis('Organizar agenda'));
    expect(text).toContain('Recomendações:');
    expect(text).toContain('Pendências:');
  });
});
