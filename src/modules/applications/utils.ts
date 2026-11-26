export interface FitResult {
  score: number;
  label: string;
  notes: string[];
  missing: string[];
}

const THEME_TERMS = [
  'música',
  'musical',
  'circulação',
  'oficina',
  'patrimônio',
  'audiovisual',
  'teatro',
  'cultura',
  'artista',
  'agentes',
];

const PROFILE_TERMS = ['mei', 'pf', 'coletivo', 'oliveira', 'minas', 'mg', 'trajetória', 'portfólio', 'educador', 'mestre'];

const BUDGET_TERM = 'orçament';

function countMatches(text: string, terms: string[]): number {
  return terms.reduce((total, term) => (text.includes(term) ? total + 1 : total), 0);
}

/**
 * Heurística determinística e local: apenas ilustra uma análise de aderência.
 * Não é IA, não consulta edital oficial e não garante elegibilidade.
 */
export function analyzeFit(edital: string, project: string): FitResult {
  const call = edital.toLocaleLowerCase('pt-BR');
  const profile = project.toLocaleLowerCase('pt-BR');
  const themeHits = countMatches(call, THEME_TERMS);
  const profileHits = countMatches(profile, PROFILE_TERMS);
  const sharedTerms = THEME_TERMS.filter((term) => call.includes(term) && profile.includes(term)).length;

  const score = Math.min(
    96,
    45 + Math.min(themeHits, 5) * 7 + Math.min(profileHits, 5) * 5 + Math.min(sharedTerms, 4) * 8 - (call.includes(BUDGET_TERM) ? 4 : 0),
  );

  const missing: string[] = [];
  if (call.includes(BUDGET_TERM)) missing.push('Planilha orçamentária');
  if (!profile.includes('portfólio')) missing.push('Portfólio atualizado');
  if (!profile.includes('cnd') && !profile.includes('certidão')) missing.push('Certidões negativas');

  const notes = [
    `Termos temáticos encontrados: ${themeHits}.`,
    `Indícios de perfil compatível: ${profileHits}.`,
    `Interseção direta edital/projeto: ${sharedTerms}.`,
  ];

  return {
    score,
    label: score >= 80 ? 'Alta aderência temática (estimativa)' : score >= 60 ? 'Aderência moderada (estimativa)' : 'Baixa aderência estimada',
    notes,
    missing,
  };
}
