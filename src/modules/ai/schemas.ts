import { z } from 'zod';

export const sourceReferenceSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  excerpt: z.string().optional(),
  url: z.string().url().optional(),
});

export const aiResponseSchema = z.object({
  analysis_type: z.enum(['conversation', 'opportunity_fit', 'profile', 'portfolio', 'curation_preview']),
  status: z.enum(['needs_human_review', 'completed', 'refused', 'error']),
  summary: z.string().min(1),
  criteria: z.array(z.string()),
  evidence_references: z.array(sourceReferenceSchema),
  missing_information: z.array(z.string()),
  recommendations: z.array(z.string()),
  fit_score: z.number().min(0).max(100).nullable(),
  confidence: z.enum(['insufficient_data', 'low', 'medium', 'high']),
  warnings: z.array(z.string()),
  requires_human_review: z.boolean(),
});

export const fitWeightsSchema = z
  .object({
    territory: z.number().min(0).max(100),
    category: z.number().min(0).max(100),
    experience: z.number().min(0).max(100),
    documentation: z.number().min(0).max(100),
    deadline: z.number().min(0).max(100),
  })
  .refine(
    (weights) =>
      weights.territory + weights.category + weights.experience + weights.documentation + weights.deadline === 100,
    { message: 'Os pesos do Fit Score devem somar 100.' },
  );

export const chatMessageSchema = z.object({
  id: z.string().min(1),
  role: z.enum(['user', 'assistant']),
  text: z.string().min(1),
  state: z.enum([
    'IDLE',
    'LISTENING',
    'THINKING',
    'ANALYZING',
    'SUGGESTING',
    'PROCESSING',
    'REVIEWING',
    'WAITING_HUMAN',
    'APPROVED',
    'NEEDS_REVIEW',
    'ERROR',
  ]),
  sources: z.array(sourceReferenceSchema),
  demo: z.boolean(),
  createdAt: z.string().min(1),
});

export const FIT_WEIGHTS = fitWeightsSchema.parse({
  territory: 25,
  category: 25,
  experience: 20,
  documentation: 20,
  deadline: 10,
});

export function parseAIResponse(value: unknown) {
  return aiResponseSchema.parse(value);
}
