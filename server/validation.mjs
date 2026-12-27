// Validação dos payloads de escrita do BFF.
import { z } from 'zod';

const name = z
  .string({ error: 'name é obrigatório.' })
  .trim()
  .min(1, 'name é obrigatório.')
  .max(160, 'name deve ter até 160 caracteres.')
  .regex(/^[^\p{Cc}]*$/u, 'name contém caracteres inválidos.');

export const taxonomySchema = z.object({
  slug: z
    .string({ error: 'slug é obrigatório.' })
    .trim()
    .max(80, 'slug deve ter até 80 caracteres.')
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'slug deve usar letras minúsculas, números e hífens.'),
  name,
  // Sem padrão: na criação vale DRAFT; na atualização, o status atual é preservado.
  status: z.enum(['DRAFT', 'ACTIVE', 'ARCHIVED'], { error: 'status inválido.' }).optional(),
});

export const territorySchema = z.object({
  name,
  uf: z
    .string({ error: 'uf inválida.' })
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{2}$/, 'uf inválida.')
    .nullish()
    .transform((value) => value ?? null),
  ibgeCode: z
    .string({ error: 'ibgeCode inválido.' })
    .trim()
    .regex(/^(?:\d{2}|\d{7})$/, 'ibgeCode deve ter 2 dígitos (UF) ou 7 dígitos (município).')
    .nullish()
    .transform((value) => value ?? null),
});

/** @returns {{data: object}|{message: string}} */
export function parseBody(schema, body) {
  const result = schema.safeParse(body ?? {});
  return result.success
    ? { data: result.data }
    : { message: result.error.issues[0]?.message ?? 'Payload inválido.' };
}
