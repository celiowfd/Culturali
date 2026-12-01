import { useState } from 'react';
import { Link } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { ArrowLeft, ArrowRight, CheckCircle2, UserPlus } from 'lucide-react';
import { Field } from '@/components/ui/Field';
import { DemoNotice, Eyebrow, PublicSection } from './components';
import {
  PUBLIC_AGENT_TYPES,
  signupDefaults,
  signupSchema,
  stepFields,
  type SignupValues,
} from './schemas';

const stepLabels = ['Identidade cultural', 'Trajetória', 'Autorização'];

export function PublicSignupPage() {
  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState<SignupValues | null>(null);
  const {
    register,
    handleSubmit,
    trigger,
    watch,
    reset,
    formState: { errors },
  } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: signupDefaults,
    mode: 'onChange',
  });

  const values = watch();

  async function goNext() {
    const valid = await trigger(stepFields[step]);
    if (valid) setStep((current) => Math.min(current + 1, stepLabels.length - 1));
  }

  function restart() {
    reset();
    setStep(0);
    setSubmitted(null);
  }

  return (
    <>
      <section className="border-b border-ivory/10 bg-deep-navy/60">
        <div className="public-wrap space-y-md py-14">
          <Eyebrow>Onboarding guiado</Eyebrow>
          <h1 className="public-title">Criar perfil cultural</h1>
          <p className="max-w-2xl text-body-md text-ivory/75">
            Três etapas para descrever quem faz cultura, onde atua e o que deseja compartilhar.
          </p>
          <DemoNotice>
            Este formulário valida os dados no navegador e não envia, salva ou publica nada.
          </DemoNotice>
        </div>
      </section>

      <PublicSection>
        {submitted ? (
          <div className="public-card mx-auto max-w-2xl space-y-lg p-xl text-center">
            <CheckCircle2 size={40} className="mx-auto text-mint" aria-hidden="true" />
            <h2 className="font-headline text-headline-md text-ivory">Perfil demonstrativo concluído</h2>
            <p className="text-label-sm text-muted">
              Nenhum dado foi transmitido ou persistido. Esta é apenas a confirmação da interface.
            </p>
            <dl className="grid gap-sm rounded-btn border border-ivory/10 bg-midnight/40 p-md text-left text-label-sm">
              <div className="flex justify-between gap-md">
                <dt className="text-muted">Nome público</dt>
                <dd className="text-ivory">{submitted.displayName}</dd>
              </div>
              <div className="flex justify-between gap-md">
                <dt className="text-muted">Tipo</dt>
                <dd className="text-ivory">{submitted.agentType}</dd>
              </div>
              <div className="flex justify-between gap-md">
                <dt className="text-muted">Território</dt>
                <dd className="text-ivory">{submitted.territory}</dd>
              </div>
              <div className="flex justify-between gap-md">
                <dt className="text-muted">Manifestação</dt>
                <dd className="text-ivory">{submitted.manifestation}</dd>
              </div>
            </dl>
            <div className="flex flex-wrap justify-center gap-sm">
              <button type="button" className="public-btn" onClick={restart}>
                Refazer demonstração
              </button>
              <Link to="/" className="public-btn public-btn-gold">
                Voltar à home
              </Link>
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-3xl">
            <ol className="mb-xl grid grid-cols-3 gap-sm" aria-label="Etapas do cadastro">
              {stepLabels.map((label, index) => {
                const active = index === step;
                const done = index < step;
                return (
                  <li
                    key={label}
                    aria-current={active ? 'step' : undefined}
                    className={`rounded-btn border p-sm text-center ${
                      active
                        ? 'border-gold/40 bg-gold/10 text-gold-light'
                        : done
                          ? 'border-mint/30 bg-mint/5 text-mint'
                          : 'border-ivory/10 text-muted'
                    }`}
                  >
                    <span className="block font-mono text-[10px]">0{index + 1}</span>
                    <span className="block text-[11px] font-semibold">{label}</span>
                  </li>
                );
              })}
            </ol>

            <form onSubmit={handleSubmit(setSubmitted)} className="public-card space-y-lg p-xl">
              {step === 0 ? (
                <div className="space-y-md">
                  <h2 className="font-headline text-headline-md text-ivory">Quem é você na cultura?</h2>
                  <Field label="Nome público" error={errors.displayName?.message}>
                    <input className="public-input" {...register('displayName')} placeholder="Como deseja ser identificado" aria-invalid={Boolean(errors.displayName)} />
                  </Field>
                  <Field label="Tipo de agente" error={errors.agentType?.message}>
                    <select className="public-input" {...register('agentType')}>
                      {PUBLIC_AGENT_TYPES.map((type) => (
                        <option key={type} value={type} className="bg-midnight text-ivory">
                          {type}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Território de atuação" error={errors.territory?.message} hint="Cidade, região ou território cultural.">
                    <input className="public-input" {...register('territory')} placeholder="Ex.: Oliveira/MG" aria-invalid={Boolean(errors.territory)} />
                  </Field>
                  <Field label="E-mail de contato" error={errors.email?.message} hint="Usado apenas nesta validação local; nada é enviado ou salvo.">
                    <input className="public-input" type="email" {...register('email')} placeholder="voce@exemplo.com" autoComplete="email" aria-invalid={Boolean(errors.email)} />
                  </Field>
                </div>
              ) : null}

              {step === 1 ? (
                <div className="space-y-md">
                  <h2 className="font-headline text-headline-md text-ivory">Conte sua trajetória</h2>
                  <Field label="Biografia curta" error={errors.bio?.message} hint="Mínimo de 20 caracteres.">
                    <textarea className="public-input min-h-[110px] resize-y" {...register('bio')} placeholder="Escreva sobre sua prática, percurso e interesses." aria-invalid={Boolean(errors.bio)} />
                  </Field>
                  <Field label="Manifestação cultural" error={errors.manifestation?.message}>
                    <input className="public-input" {...register('manifestation')} placeholder="Ex.: música popular, teatro, arte digital" aria-invalid={Boolean(errors.manifestation)} />
                  </Field>
                  <Field label="Portfólio (opcional)" error={errors.portfolioUrl?.message}>
                    <input className="public-input" {...register('portfolioUrl')} placeholder="https://..." aria-invalid={Boolean(errors.portfolioUrl)} />
                  </Field>
                  <label className="flex items-start gap-sm text-label-sm text-ivory/80">
                    <input type="checkbox" className="mt-1 accent-gold" {...register('hasEvidence')} />
                    Tenho registros ou evidências desta trajetória.
                  </label>
                </div>
              ) : null}

              {step === 2 ? (
                <div className="space-y-md">
                  <h2 className="font-headline text-headline-md text-ivory">Revisão e autorização</h2>
                  <div className="rounded-btn border border-ivory/10 bg-midnight/40 p-md text-label-sm text-ivory/75">
                    <p><span className="text-muted">Nome:</span> {values.displayName || '—'}</p>
                    <p><span className="text-muted">Tipo:</span> {values.agentType}</p>
                    <p><span className="text-muted">Território:</span> {values.territory || '—'}</p>
                    <p><span className="text-muted">Manifestação:</span> {values.manifestation || '—'}</p>
                  </div>
                  <Field label="Autorização de informações públicas" error={errors.consent?.message}>
                    <span className="flex items-start gap-sm text-label-sm text-ivory/80">
                      <input type="checkbox" className="mt-1 accent-gold" {...register('consent')} aria-invalid={Boolean(errors.consent)} />
                      Autorizo a exibição apenas dos campos públicos deste perfil demonstrativo.
                    </span>
                  </Field>
                  <Field label="Revisão humana" error={errors.reviewConfirmed?.message}>
                    <span className="flex items-start gap-sm text-label-sm text-ivory/80">
                      <input type="checkbox" className="mt-1 accent-gold" {...register('reviewConfirmed')} aria-invalid={Boolean(errors.reviewConfirmed)} />
                      Entendo que uma pessoa revisaria as informações antes de qualquer publicação real.
                    </span>
                  </Field>
                  <Field label="Privacidade" error={errors.privacyConsent?.message}>
                    <span className="flex items-start gap-sm text-label-sm text-ivory/80">
                      <input type="checkbox" className="mt-1 accent-gold" {...register('privacyConsent')} aria-invalid={Boolean(errors.privacyConsent)} />
                      Li a <Link to="/privacidade" className="text-gold-light underline">comunicação de privacidade demonstrativa</Link> e entendo que nenhum dado é transmitido.
                    </span>
                  </Field>
                  <DemoNotice>
                    Publicação real exigiria identidade verificada, BFF, política de curadoria e trilha de auditoria.
                  </DemoNotice>
                </div>
              ) : null}

              <div className="flex flex-wrap items-center justify-between gap-sm border-t border-ivory/10 pt-lg">
                <button
                  type="button"
                  className="public-btn"
                  onClick={() => setStep((current) => Math.max(0, current - 1))}
                  disabled={step === 0}
                >
                  <ArrowLeft size={15} aria-hidden="true" /> Voltar
                </button>
                {step < stepLabels.length - 1 ? (
                  <button type="button" className="public-btn public-btn-gold" onClick={goNext}>
                    Continuar <ArrowRight size={15} aria-hidden="true" />
                  </button>
                ) : (
                  <button type="submit" className="public-btn public-btn-gold">
                    <UserPlus size={15} aria-hidden="true" /> Concluir demonstração
                  </button>
                )}
              </div>
            </form>
          </div>
        )}
      </PublicSection>
    </>
  );
}
