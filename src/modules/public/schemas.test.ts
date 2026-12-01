import { describe, expect, it } from 'vitest';
import { newsletterSchema, signupSchema, stepFields } from './schemas';

const validSignup = {
  displayName: 'João Silva',
  agentType: 'Artista' as const,
  territory: 'Oliveira/MG',
  email: 'joao@exemplo.com',
  bio: 'Músico e pesquisador de repertórios locais há quinze anos.',
  manifestation: 'Música popular',
  portfolioUrl: '',
  hasEvidence: true,
  consent: true,
  reviewConfirmed: true,
  privacyConsent: true,
};

describe('schemas da superfície pública', () => {
  it('aceita um perfil demonstrativo válido', () => {
    expect(signupSchema.parse(validSignup)).toEqual(validSignup);
  });

  it('exige autorização, revisão humana e privacidade', () => {
    expect(() => signupSchema.parse({ ...validSignup, consent: false })).toThrow();
    expect(() => signupSchema.parse({ ...validSignup, reviewConfirmed: false })).toThrow();
    expect(() => signupSchema.parse({ ...validSignup, privacyConsent: false })).toThrow();
    expect(() => signupSchema.parse({ ...validSignup, email: 'invalido' })).toThrow();
  });

  it('valida e-mail e consentimento da newsletter', () => {
    expect(newsletterSchema.safeParse({ email: 'invalido', consent: true }).success).toBe(false);
    expect(newsletterSchema.safeParse({ email: 'pessoa@exemplo.com', consent: false }).success).toBe(false);
    expect(newsletterSchema.safeParse({ email: 'pessoa@exemplo.com', consent: true }).success).toBe(true);
  });

  it('organiza os campos em três etapas', () => {
    expect(stepFields).toHaveLength(3);
    expect(stepFields[0]).toContain('territory');
    expect(stepFields[2]).toContain('reviewConfirmed');
  });
});
