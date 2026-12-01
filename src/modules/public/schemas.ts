import { z } from 'zod';

export const PUBLIC_AGENT_TYPES = ['Artista', 'Produtor', 'Coletivo', 'Educador', 'Gestor'] as const;

export const signupSchema = z.object({
  displayName: z.string().trim().min(3, 'Informe ao menos 3 caracteres.'),
  agentType: z.enum(PUBLIC_AGENT_TYPES),
  territory: z.string().trim().min(2, 'Informe seu território de atuação.'),
  email: z.string().trim().email('Informe um e-mail válido.'),
  bio: z.string().trim().min(20, 'Conte um pouco mais: ao menos 20 caracteres.'),
  manifestation: z.string().trim().min(2, 'Informe uma manifestação cultural.'),
  portfolioUrl: z.union([z.string().url('Informe uma URL válida.'), z.literal('')]),
  hasEvidence: z.boolean(),
  consent: z.boolean().refine((value) => value === true, {
    message: 'É necessário autorizar o uso das informações públicas.',
  }),
  reviewConfirmed: z.boolean().refine((value) => value === true, {
    message: 'Confirme que uma pessoa revisará as informações antes de qualquer publicação.',
  }),
  privacyConsent: z.boolean().refine((value) => value === true, {
    message: 'Leia e aceite a comunicação de privacidade demonstrativa.',
  }),
});

export type SignupValues = z.infer<typeof signupSchema>;

export const newsletterSchema = z.object({
  email: z.string().email('Informe um e-mail válido.'),
  consent: z.boolean().refine((value) => value === true, {
    message: 'Autorize o recebimento para continuar.',
  }),
});

export type NewsletterValues = z.infer<typeof newsletterSchema>;

export const signupDefaults: SignupValues = {
  displayName: '',
  agentType: 'Artista',
  territory: '',
  email: '',
  bio: '',
  manifestation: '',
  portfolioUrl: '',
  hasEvidence: false,
  consent: false,
  reviewConfirmed: false,
  privacyConsent: false,
};

export const stepFields: (keyof SignupValues)[][] = [
  ['displayName', 'agentType', 'territory', 'email'],
  ['bio', 'manifestation', 'portfolioUrl'],
  ['consent', 'reviewConfirmed', 'privacyConsent'],
];
