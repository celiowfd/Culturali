import { z } from 'zod';
import { EVENT_CATEGORIES, EVENT_STATUSES } from '@/app/providers';

export const eventSchema = z.object({
  title: z.string().trim().min(3, 'Informe ao menos 3 caracteres.'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Selecione uma data válida.'),
  time: z.string().regex(/^\d{2}:\d{2}$/, 'Selecione um horário válido.'),
  category: z.enum(EVENT_CATEGORIES),
  location: z.string().trim().min(3, 'Informe o local com ao menos 3 caracteres.'),
  status: z.enum(EVENT_STATUSES),
});

export type EventFormValues = z.infer<typeof eventSchema>;
