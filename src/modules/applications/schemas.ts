import { z } from 'zod';

export const analysisSchema = z.object({
  edital: z.string().trim().min(20, 'Cole ao menos 20 caracteres do edital.'),
  perfil: z.string().trim().min(20, 'Descreva o perfil com ao menos 20 caracteres.'),
});

export type AnalysisValues = z.infer<typeof analysisSchema>;
