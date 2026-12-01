import type { AIResponse, AISourceReference } from '@contracts/ai-contracts';
import { DEMO_NOTICE } from './agent';

const LOCAL_SOURCE: AISourceReference = {
  id: 'heuristica-local',
  label: 'Heurística determinística local (src/modules/applications/utils.ts)',
};

/**
 * Resposta demonstrativa, pura e determinística. Nenhum modelo é consultado e nenhum
 * dado privado é lido. Serve apenas para exercitar a interface AI-02 com rótulo explícito.
 */
export function createDemoAnalysis(prompt: string): AIResponse {
  const text = prompt.toLocaleLowerCase('pt-BR');

  let summary = 'Posso organizar essa demanda em etapas, mas ainda não há modelo conectado para analisar o conteúdo.';
  const criteria: string[] = ['Contexto autorizado', 'Informações disponíveis', 'Próxima decisão humana'];
  const missingInformation = ['Documentação de origem', 'Contexto de organização e território'];
  const recommendations: string[] = ['Reúna as fontes antes de qualquer decisão.', 'Peça revisão humana quando houver curadoria.'];

  if (text.includes('edital') || text.includes('oportunidade')) {
    summary = 'Posso listar critérios e pendências do edital, mas a aderência exibida hoje é apenas heurística local.';
    criteria.splice(0, 1, 'Território', 'Categoria', 'Experiência', 'Documentação', 'Prazo');
    recommendations.unshift('Confira o edital oficial antes de concluir a elegibilidade.');
  } else if (text.includes('portfólio') || text.includes('portfolio')) {
    summary = 'Posso sugerir uma estrutura de portfólio, sem publicar nada automaticamente.';
    recommendations.unshift('Revise créditos, direitos e evidências antes de publicar.');
  } else if (text.includes('agenda') || text.includes('evento') || text.includes('show')) {
    summary = 'Posso ajudar a organizar a agenda, mas não acesso dados privados nem confirmo realização sem evidência.';
    recommendations.unshift('Vincule evidências ao evento realizado apenas com autorização.');
  }

  return {
    analysis_type: 'conversation',
    status: 'needs_human_review',
    summary,
    criteria,
    evidence_references: [LOCAL_SOURCE],
    missing_information: missingInformation,
    recommendations,
    fit_score: null,
    confidence: 'insufficient_data',
    warnings: [DEMO_NOTICE, 'Elegibilidade e autoria não foram confirmadas.'],
    requires_human_review: true,
  };
}

/**
 * Resposta demonstrativa para documentos anexados. Não lê o conteúdo dos arquivos,
 * não executa OCR e não consulta modelo. Apenas confirma o recebimento no repositório
 * temporário local e registra o prazo de retenção.
 */
export function createDocumentDemoAnalysis(
  documents: { name: string; kind: 'image' | 'pdf' }[],
): AIResponse {
  const total = documents.length;
  const labels = documents.map((document) => `• ${document.name} (${document.kind === 'pdf' ? 'PDF' : 'imagem'})`).join('\n');
  const summary =
    total === 0
      ? 'Nenhum documento foi anexado.'
      : `Recebi ${total} documento${total === 1 ? '' : 's'} para análise documental demonstrativa. O conteúdo não foi lido por modelo de IA nem enviado a servidor.`;

  return {
    analysis_type: 'conversation',
    status: 'needs_human_review',
    summary: `${summary}\n\nArquivos:\n${labels}`,
    criteria: ['Formato permitido (JPG, PNG ou PDF)', 'Tamanho máximo de 10 MB', 'Retenção temporária de 10 dias'],
    evidence_references: [
      {
        id: 'repositorio-temporario-local',
        label: 'Repositório temporário local do navegador (retenção de 10 dias)',
      },
    ],
    missing_information: [
      'Conteúdo extraído dos documentos (OCR/leitura ainda não conectados)',
      'Contexto e objetivo da análise',
    ],
    recommendations: [
      'Revise os documentos antes de qualquer decisão.',
      'Remova do repositório temporário o que não precisar mais ser guardado.',
      'Solicite revisão humana para elegibilidade, direitos e dados pessoais.',
    ],
    fit_score: null,
    confidence: 'insufficient_data',
    warnings: [DEMO_NOTICE, 'A retenção de 10 dias é local ao navegador e não é garantia de armazenamento em servidor.'],
    requires_human_review: true,
  };
}

export function formatDemoMessage(analysis: AIResponse): string {
  const recommendations = analysis.recommendations.map((item) => `• ${item}`).join('\n');
  const pendencias = analysis.missing_information.map((item) => `• ${item}`).join('\n');
  return `${analysis.summary}\n\nRecomendações:\n${recommendations}\n\nPendências:\n${pendencias}`;
}
