import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { ArrowRight, Info, LogIn, LogOut } from 'lucide-react';
import { Field } from '@/components/ui/Field';
import { DemoNotice, Eyebrow, PublicSection } from '@/modules/public/components';
import {
  ADMIN_MASTER_DEMO_EMAIL,
  ADMIN_MASTER_DEMO_PASSWORD,
  useDemoAuth,
} from '@/app/demo-auth';

const loginSchema = z.object({
  email: z.string().email('Informe um e-mail válido.'),
  password: z.string().min(6, 'Use ao menos 6 caracteres.'),
});

type LoginValues = z.infer<typeof loginSchema>;

function safeRedirect(value: string | null): string {
  if (!value) return '/app';
  return /^\/app(?:\/|$)/.test(value) ? value : '/app';
}

export function DemoLoginPage() {
  const { session, signIn, signOut } = useDemoAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const redirectTo = safeRedirect(searchParams.get('redirect'));
  const [authError, setAuthError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const submit = handleSubmit(async (values) => {
    setAuthError(null);
    try {
      await signIn(values.email);
      navigate(redirectTo, { replace: true });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Falha ao iniciar sessao.';
      setAuthError(message);
    }
  });

  return (
    <>
      <section className="border-b border-ivory/10 bg-deep-navy/60">
        <div className="public-wrap space-y-md py-14">
          <Eyebrow>Acesso demonstrativo</Eyebrow>
          <h1 className="public-title">Entrar no Culturali</h1>
          <p className="max-w-2xl text-body-md text-ivory/75">
            Simulação de acesso ao Palco &amp; Fomento. Nenhuma credencial é verificada e nenhum dado é enviado a servidor.
          </p>
          <DemoNotice>
            Sessão local de demonstração (ADR-0002, ADR-0007). Firebase, BFF e PostgreSQL não estão ativos. Não use uma senha real.
          </DemoNotice>
        </div>
      </section>

      <PublicSection>
        <div className="mx-auto grid max-w-4xl gap-md lg:grid-cols-[1.05fr_0.95fr]">
          <div className="public-card space-y-lg p-xl">
            {session ? (
              <>
                <div className="flex items-center gap-sm">
                  <LogIn size={18} className="text-gold-light" aria-hidden="true" />
                  <h2 className="font-headline text-headline-md text-ivory">Sessão demonstrativa ativa</h2>
                </div>
                <div className="space-y-xs text-label-sm text-ivory/75">
                  <p>
                    <strong className="text-ivory">{session.user.name}</strong> · {session.user.email}
                  </p>
                  <p className="text-[11px] text-gold-light">
                    Perfil na demonstração: {session.user.roleLabel}
                  </p>
                  <p className="flex items-start gap-xs font-mono text-[10px] text-muted">
                    <Info size={12} className="mt-0.5 shrink-0" aria-hidden="true" />
                    <span className="break-all">token local: {session.token}</span>
                  </p>
                  {session.auth?.fallbackUsed ? (
                    <p className="text-[11px] text-amber-300/90">
                      Modo BFF solicitado, mas indisponível/não configurado ({session.auth.bffStatus ?? 'sem status'}). Fallback explícito para demo local.
                    </p>
                  ) : null}
                </div>
                <div className="flex flex-wrap gap-sm">
                  <Link to={redirectTo} className="public-btn public-btn-gold">
                    Continuar para o app <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                  <button type="button" className="public-btn" onClick={signOut}>
                    <LogOut size={15} aria-hidden="true" /> Encerrar sessão
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-sm">
                  <LogIn size={18} className="text-gold-light" aria-hidden="true" />
                  <h2 className="font-headline text-headline-md text-ivory">Acesso de demonstração</h2>
                </div>

                <form className="space-y-md" onSubmit={submit} aria-label="Formulário de acesso demonstrativo" noValidate>
                  <Field
                    label="E-mail"
                    error={errors.email?.message}
                    hint="Qualquer e-mail válido abre a sessão demonstrativa."
                  >
                    <input
                      className="public-input"
                      type="email"
                      autoComplete="email"
                      placeholder="voce@exemplo.com"
                      aria-invalid={Boolean(errors.email)}
                      {...register('email')}
                    />
                  </Field>

                  <Field
                    label="Senha"
                    error={errors.password?.message}
                    hint="Mínimo de 6 caracteres. Não é armazenada nem enviada."
                  >
                    <input
                      className="public-input"
                      type="password"
                      autoComplete="current-password"
                      placeholder="••••••••"
                      aria-invalid={Boolean(errors.password)}
                      {...register('password')}
                    />
                  </Field>

                  {authError ? (
                    <p role="alert" className="text-label-sm text-coral">{authError}</p>
                  ) : null}
                  <div className="flex flex-wrap items-center gap-sm">
                    <button type="submit" className="public-btn public-btn-gold">
                      <LogIn size={15} aria-hidden="true" /> Entrar na demonstração
                    </button>
                    <button
                      type="button"
                      className="public-btn"
                      onClick={() => {
                        setValue('email', 'agente@culturali.demo', { shouldValidate: true });
                        setValue('password', 'demonstracao', { shouldValidate: true });
                      }}
                    >
                      Preencher agente
                    </button>
                    <button
                      type="button"
                      className="public-btn"
                      onClick={() => {
                        setValue('email', ADMIN_MASTER_DEMO_EMAIL, { shouldValidate: true });
                        setValue('password', ADMIN_MASTER_DEMO_PASSWORD, { shouldValidate: true });
                      }}
                    >
                      Preencher Admin master
                    </button>
                  </div>
                </form>

                <p className="text-[11px] leading-relaxed text-muted">
                  Não há validação de identidade. O “token” é apenas um identificador local de demonstração, sem valor de
                  autenticação ou autorização. O perfil <strong className="text-ivory">Admin master</strong> é atribuído
                  pela convenção de e-mail da demonstração, não por RBAC de servidor.
                </p>
              </>
            )}
          </div>

          <aside className="public-card space-y-md p-xl">
            <h2 className="font-headline text-headline-md text-ivory">Arquitetura-alvo</h2>
            <ol className="grid gap-sm text-label-sm text-ivory/75">
              <li><span className="font-mono text-gold-light">01</span> Google Login autoriza a identidade.</li>
              <li><span className="font-mono text-gold-light">02</span> Firebase Authentication emite e valida o token.</li>
              <li><span className="font-mono text-gold-light">03</span> BFF converte a identidade em usuário interno com papéis executáveis.</li>
              <li><span className="font-mono text-gold-light">04</span> PostgreSQL persiste o domínio; o onboarding define o perfil cultural.</li>
            </ol>
            <DemoNotice>
              Quando Firebase e BFF estiverem configurados, esta tela será substituída pelo fluxo real. Até lá, o acesso é apenas
              uma simulação de interface.
            </DemoNotice>
            <div className="flex flex-wrap gap-sm">
              <Link to="/cadastro" className="public-btn public-btn-gold">Criar perfil demonstrativo</Link>
              <Link to="/sobre" className="public-btn">Conhecer a plataforma</Link>
            </div>
          </aside>
        </div>
      </PublicSection>
    </>
  );
}
