import { describe, expect, it } from 'vitest';
import { aiResponseSchema, chatMessageSchema, fitWeightsSchema, parseAIResponse } from './schemas';

const validResponse = {
  analysis_type: 'conversation',
  status: 'needs_human_review',
  summary: 'Análise preliminar.',
  criteria: ['Território'],
  evidence_references: [{ id: 'fonte-1', label: 'Fonte local' }],
  missing_information: ['Documentação'],
  recommendations: ['Revisar'],
  fit_score: null,
  confidence: 'insufficient_data',
  warnings: ['Sem modelo conectado.'],
  requires_human_review: true,
};

describe('schemas de IA', () => {
  it('aceita uma resposta válida', () => {
    expect(parseAIResponse(validResponse)).toEqual(validResponse);
  });

  it('rejeita fit_score fora da faixa', () => {
    expect(() => aiResponseSchema.parse({ ...validResponse, fit_score: 120 })).toThrow();
  });

  it('aceita apenas pesos que somam 100', () => {
    expect(() => fitWeightsSchema.parse({ territory: 25, category: 25, experience: 20, documentation: 20, deadline: 10 })).not.toThrow();
    expect(() => fitWeightsSchema.parse({ territory: 25, category: 25, experience: 20, documentation: 20, deadline: 9 })).toThrow();
  });

  it('valida mensagens de conversa', () => {
    const message = {
      id: 'm1',
      role: 'assistant',
      text: 'Resposta demonstrativa.',
      state: 'SUGGESTING',
      sources: [],
      demo: true,
      createdAt: '2026-11-27T00:00:00.000Z',
    };
    expect(chatMessageSchema.parse(message)).toEqual(message);
  });
});
