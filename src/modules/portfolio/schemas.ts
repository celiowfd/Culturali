import { z } from 'zod';

/** Aceita watch, youtu.be, embed, shorts e live; valida o formato do ID. */
export function extractYouTubeId(value: string): string | null {
  const raw = value.trim();
  if (!raw) return null;

  try {
    const url = new URL(raw.startsWith('http') ? raw : `https://${raw}`);
    const host = url.hostname.replace(/^www\./, '');
    const segments = url.pathname.split('/').filter(Boolean);

    if (host === 'youtu.be' && segments[0]) return /^[\w-]{11}$/.test(segments[0]) ? segments[0] : null;
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (segments[0] === 'watch') {
        const id = url.searchParams.get('v');
        return id && /^[\w-]{11}$/.test(id) ? id : null;
      }
      if (['embed', 'shorts', 'live'].includes(segments[0]) && segments[1]) {
        return /^[\w-]{11}$/.test(segments[1]) ? segments[1] : null;
      }
    }
  } catch {
    return null;
  }

  return null;
}

export const videoSchema = z.object({
  title: z.string().trim().min(3, 'Informe um título com ao menos 3 caracteres.'),
  url: z
    .string()
    .trim()
    .refine((value) => extractYouTubeId(value) !== null, 'Informe uma URL válida do YouTube.'),
});

export const achievementSchema = z.object({
  title: z.string().trim().min(3, 'Informe ao menos 3 caracteres.'),
  year: z.string().regex(/^\d{4}$/, 'Informe um ano com 4 dígitos.'),
  place: z.string().trim().min(3, 'Informe o local com ao menos 3 caracteres.'),
  evidence: z.boolean(),
});

export type VideoFormValues = z.infer<typeof videoSchema>;
export type AchievementFormValues = z.infer<typeof achievementSchema>;
