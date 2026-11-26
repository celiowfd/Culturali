import { describe, expect, it } from 'vitest';
import { achievementSchema, extractYouTubeId, videoSchema } from './schemas';

describe('extractYouTubeId', () => {
  it.each([
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10',
    'https://youtu.be/dQw4w9WgXcQ',
    'https://www.youtube.com/embed/dQw4w9WgXcQ',
    'https://www.youtube.com/shorts/dQw4w9WgXcQ',
    'youtube.com/live/dQw4w9WgXcQ',
  ])('aceita formato %s', (url) => {
    expect(extractYouTubeId(url)).toBe('dQw4w9WgXcQ');
  });

  it('rejeita URLs inválidas', () => {
    expect(extractYouTubeId('https://example.com/video')).toBeNull();
    expect(extractYouTubeId('https://youtu.be/curto')).toBeNull();
    expect(extractYouTubeId('')).toBeNull();
  });
});

describe('videoSchema', () => {
  it('valida título e URL', () => {
    expect(videoSchema.safeParse({ title: 'Show ao vivo', url: 'https://youtu.be/dQw4w9WgXcQ' }).success).toBe(true);
    expect(videoSchema.safeParse({ title: 'A', url: 'https://youtu.be/dQw4w9WgXcQ' }).success).toBe(false);
    expect(videoSchema.safeParse({ title: 'Show', url: 'https://vimeo.com/123' }).success).toBe(false);
  });
});

describe('achievementSchema', () => {
  it('exige ano de 4 dígitos e evidência explícita', () => {
    expect(achievementSchema.safeParse({ title: 'Show na Praça', year: '2026', place: 'Oliveira/MG', evidence: true }).success).toBe(true);
    expect(achievementSchema.safeParse({ title: 'Show na Praça', year: '26', place: 'Oliveira/MG', evidence: true }).success).toBe(false);
  });
});
