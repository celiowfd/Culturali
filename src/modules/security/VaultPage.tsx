import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LockKeyhole,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Unlock,
} from 'lucide-react';
import { useDemoAuth } from '@/app/demo-auth';
import { AUDIT_ACTIONS, recordAudit } from './audit';
import {
  VAULT_CATEGORIES,
  VAULT_CATEGORY_LABELS,
  VaultError,
  vaultRepository,
  type VaultCategory,
  type VaultDescription,
  type VaultSecretMetadata,
  type VaultSecretPayload,
} from './vault';
import { MIN_PASSPHRASE_LENGTH, passphraseStrength } from './vault-crypto';
import {
  formatAutoLock,
  formatSecurityTimestamp,
  formatVaultDate,
  maskSecretValue,
} from './security-format';

const AUTO_LOCK_MS = 5 * 60 * 1000;

const secretSchema = z.object({
  label: z.string().trim().min(2, 'Use ao menos 2 caracteres.').max(80, 'Máximo de 80 caracteres.'),
  category: z.enum(VAULT_CATEGORIES),
  username: z.string().trim().max(120, 'Máximo de 120 caracteres.').optional(),
  value: z.string().min(1, 'Informe o valor do segredo.').max(4000, 'Máximo de 4.000 caracteres.'),
  note: z.string().trim().max(300, 'Máximo de 300 caracteres.').optional(),
});

type SecretValues = z.infer<typeof secretSchema>;

type VaultState = 'checking' | 'absent' | 'locked' | 'unlocked';

function errorMessage(error: unknown): string {
  if (error instanceof VaultError) return error.message;
  return 'Não foi possível concluir a operação no cofre local.';
}

export function VaultPage() {
  const { session } = useDemoAuth();
  const repo = vaultRepository;

  const actor = useMemo(
    () =>
      session
        ? { name: session.user.name, email: session.user.email, role: session.user.role }
        : null,
    [session],
  );

  const [state, setState] = useState<VaultState>('checking');
  const [description, setDescription] = useState<VaultDescription | null>(null);
  const [secrets, setSecrets] = useState<VaultSecretMetadata[]>([]);
  const [passphrase, setPassphrase] = useState('');
  const [confirmPassphrase, setConfirmPassphrase] = useState('');
  const [showPassphrase, setShowPassphrase] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [revealed, setRevealed] = useState<Record<string, VaultSecretPayload>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [remaining, setRemaining] = useState(AUTO_LOCK_MS);

  const {
    register,
    handleSubmit,
    reset: resetSecretForm,
    formState: { errors, isSubmitting },
  } = useForm<SecretValues>({
    resolver: zodResolver(secretSchema),
    defaultValues: { label: '', category: 'credencial', username: '', value: '', note: '' },
  });

  const refresh = useCallback(() => {
    setDescription(repo.describe());
    setSecrets(repo.listSecrets());
  }, [repo]);

  useEffect(() => {
    const exists = repo.exists();
    const unlocked = repo.isUnlocked();
    setDescription(repo.describe());
    setSecrets(repo.listSecrets());
    setState(exists ? (unlocked ? 'unlocked' : 'locked') : 'absent');
  }, [repo]);

  const performLock = useCallback(
    (reason: 'manual' | 'inactivity') => {
      repo.lock();
      setState('locked');
      setRevealed({});
      setPassphrase('');
      setConfirmPassphrase('');
      setShowPassphrase(false);
      setConfirmReset(false);
      setConfirmDeleteId(null);
      setRemaining(AUTO_LOCK_MS);
      if (actor) {
        void recordAudit({
          action: AUDIT_ACTIONS.VAULT_LOCK,
          actor,
          summary:
            reason === 'manual'
              ? 'Cofre local bloqueado manualmente.'
              : 'Cofre local bloqueado automaticamente por inatividade.',
          resource: '/app/admin/cofre',
          metadata: { reason },
        }).catch(() => undefined);
      }
    },
    [actor, repo],
  );

  useEffect(() => {
    if (state !== 'unlocked') return;
    let lastActivity = Date.now();
    const resetActivity = () => {
      lastActivity = Date.now();
    };
    window.addEventListener('pointerdown', resetActivity);
    window.addEventListener('keydown', resetActivity);
    window.addEventListener('wheel', resetActivity, { passive: true });
    window.addEventListener('touchstart', resetActivity, { passive: true });

    const interval = window.setInterval(() => {
      const left = AUTO_LOCK_MS - (Date.now() - lastActivity);
      setRemaining(Math.max(0, left));
      if (left <= 0) performLock('inactivity');
    }, 1000);

    return () => {
      window.removeEventListener('pointerdown', resetActivity);
      window.removeEventListener('keydown', resetActivity);
      window.removeEventListener('wheel', resetActivity);
      window.removeEventListener('touchstart', resetActivity);
      window.clearInterval(interval);
    };
  }, [performLock, state]);

  useEffect(() => {
    if (!confirmDeleteId) return;
    const timer = window.setTimeout(() => setConfirmDeleteId(null), 5000);
    return () => window.clearTimeout(timer);
  }, [confirmDeleteId]);

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    if (passphrase !== confirmPassphrase) {
      setError('As duas frases secretas não coincidem.');
      return;
    }
    setBusy(true);
    try {
      await repo.create(passphrase);
      refresh();
      setState('unlocked');
      setPassphrase('');
      setConfirmPassphrase('');
      setRemaining(AUTO_LOCK_MS);
      setNotice(
        'Cofre local criado e desbloqueado apenas nesta aba. Sem a frase secreta não há recuperação.',
      );
      if (actor) {
        await recordAudit({
          action: AUDIT_ACTIONS.VAULT_CREATE,
          actor,
          summary: 'Cofre local demonstrativo criado com chave derivada por PBKDF2.',
          resource: '/app/admin/cofre',
          reason: 'Criação do cofre local demonstrativo pelo Admin master.',
          metadata: { kdfIterations: 210000, cipher: 'AES-GCM' },
        });
      }
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  async function handleUnlock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      await repo.unlock(passphrase);
      refresh();
      setState('unlocked');
      setPassphrase('');
      setShowPassphrase(false);
      setRemaining(AUTO_LOCK_MS);
      setNotice('Cofre desbloqueado apenas nesta aba.');
      if (actor) {
        await recordAudit({
          action: AUDIT_ACTIONS.VAULT_UNLOCK,
          actor,
          summary: 'Cofre local desbloqueado.',
          resource: '/app/admin/cofre',
          metadata: { secretCount: repo.describe()?.secretCount ?? 0 },
        });
      }
    } catch (cause) {
      setError(errorMessage(cause));
      if (actor && cause instanceof VaultError && cause.code === 'invalid-passphrase') {
        await recordAudit({
          action: AUDIT_ACTIONS.VAULT_UNLOCK_FAILED,
          actor,
          summary: 'Tentativa de desbloqueio do cofre local malsucedida.',
          resource: '/app/admin/cofre',
          severity: 'warning',
          metadata: { result: 'invalid-passphrase' },
        }).catch(() => undefined);
      }
    } finally {
      setBusy(false);
    }
  }

  const onAddSecret = handleSubmit(async (values) => {
    setError(null);
    setNotice(null);
    try {
      const created = await repo.addSecret({
        label: values.label,
        category: values.category,
        value: values.value,
        ...(values.username ? { username: values.username } : {}),
        ...(values.note ? { note: values.note } : {}),
      });
      resetSecretForm();
      refresh();
      setNotice(`Segredo "${created.label}" cadastrado e cifrado no navegador.`);
      if (actor) {
        await recordAudit({
          action: AUDIT_ACTIONS.VAULT_SECRET_CREATE,
          actor,
          summary: 'Novo segredo cadastrado no cofre local.',
          resource: '/app/admin/cofre',
          reason: 'Cadastro de segredo no cofre demonstrativo.',
          metadata: { category: created.category, secretId: created.id },
        });
      }
    } catch (cause) {
      setError(errorMessage(cause));
    }
  });

  async function revealSecret(secret: VaultSecretMetadata) {
    setError(null);
    try {
      const payload = await repo.revealSecret(secret.id);
      setRevealed((current) => ({ ...current, [secret.id]: payload }));
      if (actor) {
        await recordAudit({
          action: AUDIT_ACTIONS.VAULT_SECRET_REVEAL,
          actor,
          summary: 'Segredo do cofre local exibido na tela.',
          resource: '/app/admin/cofre',
          severity: 'warning',
          metadata: { category: secret.category, secretId: secret.id },
        }).catch(() => undefined);
      }
    } catch (cause) {
      setError(errorMessage(cause));
    }
  }

  function hideSecret(id: string) {
    setRevealed((current) => {
      const next = { ...current };
      delete next[id];
      return next;
    });
  }

  async function copySecret(secret: VaultSecretMetadata) {
    setError(null);
    setCopiedId(null);
    try {
      const payload = revealed[secret.id] ?? (await repo.revealSecret(secret.id));
      if (!revealed[secret.id]) {
        setRevealed((current) => ({ ...current, [secret.id]: payload }));
      }
      await navigator.clipboard.writeText(payload.value);
      setCopiedId(secret.id);
      window.setTimeout(() => setCopiedId(null), 2500);
    } catch {
      setError('Não foi possível copiar o segredo neste navegador.');
    }
  }

  async function removeSecret(secret: VaultSecretMetadata) {
    setError(null);
    setNotice(null);
    try {
      await repo.removeSecret(secret.id);
      setConfirmDeleteId(null);
      setRevealed((current) => {
        const next = { ...current };
        delete next[secret.id];
        return next;
      });
      refresh();
      setNotice('Segredo removido do cofre local.');
      if (actor) {
        await recordAudit({
          action: AUDIT_ACTIONS.VAULT_SECRET_DELETE,
          actor,
          summary: 'Segredo removido do cofre local.',
          resource: '/app/admin/cofre',
          reason: 'Remoção de segredo solicitada pelo Admin master.',
          metadata: { category: secret.category, secretId: secret.id },
        });
      }
    } catch (cause) {
      setError(errorMessage(cause));
    }
  }

  async function resetVault() {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    repo.reset();
    setConfirmReset(false);
    setRevealed({});
    setSecrets([]);
    setDescription(null);
    setState('absent');
    setPassphrase('');
    setConfirmPassphrase('');
    setError(null);
    setNotice('Cofre local apagado. Não há backup nem recuperação.');
    if (actor) {
      await recordAudit({
        action: AUDIT_ACTIONS.VAULT_RESET,
        actor,
        summary: 'Cofre local apagado por completo.',
        resource: '/app/admin/cofre',
        reason: 'Exclusão total solicitada pelo Admin master.',
        severity: 'critical',
      }).catch(() => undefined);
    }
  }

  const strength = passphraseStrength(passphrase);
  const isAdminView = Boolean(session);

  return (
    <div className="flex flex-col gap-lg pb-xl">
      <section className="glass-strong rounded-card border border-gold/20 p-lg">
        <div className="flex flex-col gap-md lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-sm max-w-3xl">
            <p className="font-label text-[11px] uppercase tracking-[0.18em] text-gold-light">
              Admin master · Segurança
            </p>
            <h1 className="font-display text-display-sm text-ivory">Cofre de segredos</h1>
            <p className="text-body-sm text-ivory/75 leading-relaxed">
              Cofre local demonstrativo com criptografia{' '}
              <strong className="text-ivory">AES-256-GCM</strong> no navegador. A chave é derivada
              da frase secreta por PBKDF2-SHA256 e existe apenas em memória; ao bloquear, ela é
              descartada.
            </p>
            <div className="flex items-start gap-sm rounded-md border border-coral/30 bg-coral/10 p-sm text-[11px] text-coral">
              <ShieldAlert size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
              <p>
                <strong>Use apenas dados fictícios.</strong> Não guarde credenciais reais. Este
                cofre não substitui um gerenciador de segredos: não há backup, sincronização,
                recuperação de frase, RBAC de servidor nem auditoria remota. Sem a frase, os dados
                são irrecuperáveis.
              </p>
            </div>
            <p className="text-[10px] text-muted">
              KDF: PBKDF2-SHA256 · {isAdminView ? '210.000 iterações' : '210.000 iterações'} ·
              AES-256-GCM · IV de 12 bytes por segredo · salt de 16 bytes
            </p>
          </div>

          <div className="grid grid-cols-2 gap-sm min-w-[260px]">
            <div className="glass rounded-md border border-ivory/10 p-sm">
              <div className="text-[10px] uppercase tracking-wide text-muted">Estado</div>
              <div className="font-label text-label-sm text-ivory">
                {state === 'unlocked'
                  ? 'Desbloqueado'
                  : state === 'locked'
                    ? 'Bloqueado'
                    : state === 'absent'
                      ? 'Não criado'
                      : 'Verificando'}
              </div>
            </div>
            <div className="glass rounded-md border border-ivory/10 p-sm">
              <div className="text-[10px] uppercase tracking-wide text-muted">Segredos</div>
              <div className="font-display text-headline-md text-ivory">{secrets.length}</div>
            </div>
            <div className="glass rounded-md border border-ivory/10 p-sm col-span-2">
              <div className="text-[10px] uppercase tracking-wide text-muted">Criado em</div>
              <div className="text-[11px] text-ivory/80">
                {description ? formatVaultDate(description.createdAt) : '—'}
              </div>
            </div>
          </div>
        </div>
      </section>

      {error ? (
        <div
          role="alert"
          className="flex items-start gap-sm rounded-md border border-coral/40 bg-coral/10 p-sm text-[11px] text-coral"
        >
          <AlertTriangle size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
          <p>{error}</p>
        </div>
      ) : null}

      {notice ? (
        <div className="flex items-start gap-sm rounded-md border border-mint/30 bg-mint/10 p-sm text-[11px] text-mint">
          <CheckCircle2 size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
          <p>{notice}</p>
        </div>
      ) : null}

      {state === 'absent' ? (
        <section className="glass rounded-card border border-ivory/10 p-lg max-w-2xl">
          <div className="flex items-center gap-sm">
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-gold-light">
              <LockKeyhole size={18} aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-label text-label-md text-ivory">Criar cofre local</h2>
              <p className="text-[11px] text-muted">
                A frase secreta não é armazenada em lugar algum.
              </p>
            </div>
          </div>

          <form className="mt-md space-y-sm" onSubmit={(event) => void handleCreate(event)}>
            <label className="block text-[11px] font-semibold text-muted">
              Frase secreta
              <div className="relative mt-1">
                <input
                  type={showPassphrase ? 'text' : 'password'}
                  value={passphrase}
                  onChange={(event) => setPassphrase(event.target.value)}
                  className="public-input pr-10"
                  autoComplete="new-password"
                  placeholder={`Mínimo de ${MIN_PASSPHRASE_LENGTH} caracteres`}
                  aria-label="Frase secreta do cofre"
                />
                <button
                  type="button"
                  onClick={() => setShowPassphrase((current) => !current)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted hover:text-ivory"
                  aria-label={showPassphrase ? 'Ocultar frase secreta' : 'Mostrar frase secreta'}
                >
                  {showPassphrase ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
                </button>
              </div>
            </label>

            <div>
              <div className="flex gap-1" aria-hidden="true">
                {[0, 1, 2, 3].map((index) => (
                  <span
                    key={index}
                    className={`h-1.5 flex-1 rounded-pill ${
                      index < strength.score
                        ? strength.score >= 3
                          ? 'bg-mint'
                          : strength.score === 2
                            ? 'bg-gold'
                            : 'bg-coral'
                        : 'bg-ivory/10'
                    }`}
                  />
                ))}
              </div>
              <p className="mt-1 text-[10px] text-muted">
                Força: <span className="text-ivory/80">{strength.label}</span>
                {strength.hints.length > 0 ? ` · ${strength.hints[0]}` : ''}
              </p>
            </div>

            <label className="block text-[11px] font-semibold text-muted">
              Confirmar frase secreta
              <input
                type={showPassphrase ? 'text' : 'password'}
                value={confirmPassphrase}
                onChange={(event) => setConfirmPassphrase(event.target.value)}
                className="public-input mt-1"
                autoComplete="new-password"
                placeholder="Repita a frase secreta"
                aria-label="Confirmar frase secreta do cofre"
              />
            </label>

            <button
              type="submit"
              disabled={busy || passphrase.length < MIN_PASSPHRASE_LENGTH}
              className="tap inline-flex items-center gap-xs rounded-btn border border-gold/40 bg-gold/15 px-sm py-2 text-[11px] font-semibold text-gold-light transition hover:bg-gold/25 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <KeyRound size={14} aria-hidden="true" />
              {busy ? 'Criando...' : 'Criar cofre local'}
            </button>
          </form>
        </section>
      ) : null}

      {state === 'locked' ? (
        <section className="glass rounded-card border border-ivory/10 p-lg max-w-2xl">
          <div className="flex items-center gap-sm">
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-cyan/40 bg-cyan/10 text-cyan">
              <Lock size={18} aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-label text-label-md text-ivory">Cofre bloqueado</h2>
              <p className="text-[11px] text-muted">
                {description
                  ? `${description.secretCount} segredo(s) · última atualização ${formatSecurityTimestamp(description.updatedAt)}`
                  : 'Metadados indisponíveis.'}
              </p>
            </div>
          </div>

          <form className="mt-md space-y-sm" onSubmit={(event) => void handleUnlock(event)}>
            <label className="block text-[11px] font-semibold text-muted">
              Frase secreta
              <div className="relative mt-1">
                <input
                  type={showPassphrase ? 'text' : 'password'}
                  value={passphrase}
                  onChange={(event) => setPassphrase(event.target.value)}
                  className="public-input pr-10"
                  autoComplete="current-password"
                  placeholder="Digite a frase do cofre"
                  aria-label="Frase secreta para desbloquear o cofre"
                />
                <button
                  type="button"
                  onClick={() => setShowPassphrase((current) => !current)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted hover:text-ivory"
                  aria-label={showPassphrase ? 'Ocultar frase secreta' : 'Mostrar frase secreta'}
                >
                  {showPassphrase ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
                </button>
              </div>
            </label>
            <div className="flex flex-wrap items-center gap-sm">
              <button
                type="submit"
                disabled={busy || !passphrase}
                className="tap inline-flex items-center gap-xs rounded-btn border border-cyan/40 bg-cyan/15 px-sm py-2 text-[11px] font-semibold text-cyan transition hover:bg-cyan/25 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Unlock size={14} aria-hidden="true" />
                {busy ? 'Desbloqueando...' : 'Desbloquear cofre'}
              </button>
              <button
                type="button"
                onClick={() => void resetVault()}
                className={`tap inline-flex items-center gap-xs rounded-btn border px-sm py-2 text-[11px] font-semibold transition ${
                  confirmReset
                    ? 'border-coral/60 bg-coral/20 text-coral'
                    : 'border-ivory/15 text-muted hover:border-coral/40 hover:text-coral'
                }`}
              >
                <Trash2 size={14} aria-hidden="true" />
                {confirmReset ? 'Confirmar exclusão total' : 'Apagar cofre local'}
              </button>
              {confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="text-[11px] text-muted underline"
                >
                  Cancelar
                </button>
              ) : null}
            </div>
            <p className="text-[10px] text-muted">
              Esqueceu a frase? Não existe recuperação: o único caminho é apagar o cofre e criar
              outro.
            </p>
          </form>
        </section>
      ) : null}

      {state === 'unlocked' ? (
        <>
          <section className="glass rounded-card border border-mint/25 p-md flex flex-col gap-sm">
            <div className="flex flex-col gap-sm sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-sm">
                <ShieldCheck size={18} className="text-mint" aria-hidden="true" />
                <div>
                  <p className="font-label text-label-sm text-ivory">Cofre desbloqueado nesta aba</p>
                  <p className="text-[10px] text-muted">
                    Bloqueio automático por inatividade em{' '}
                    <span className="font-mono text-ivory/80">{formatAutoLock(remaining)}</span> ·
                    chave apenas em memória
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => performLock('manual')}
                className="tap inline-flex items-center gap-xs rounded-btn border border-ivory/20 px-sm py-2 text-[11px] font-semibold text-ivory/80 transition hover:bg-surface/60"
              >
                <Lock size={14} aria-hidden="true" />
                Bloquear agora
              </button>
            </div>
          </section>

          <div className="grid gap-md xl:grid-cols-[1fr_1.15fr]">
            <section className="glass rounded-card border border-ivory/10 p-md">
              <div className="flex items-center gap-xs text-ivory font-label text-label-sm">
                <Plus size={14} className="text-gold-light" aria-hidden="true" />
                Novo segredo
              </div>
              <p className="mt-1 text-[10px] text-muted">
                O valor e o usuário são cifrados. Apenas rótulo, categoria e datas ficam em
                metadados legíveis.
              </p>

              <form className="mt-sm space-y-sm" onSubmit={onAddSecret} noValidate>
                <label className="block text-[11px] font-semibold text-muted">
                  Rótulo
                  <input
                    {...register('label')}
                    className="public-input mt-1"
                    placeholder="Ex.: API fictícia do edital"
                    aria-invalid={Boolean(errors.label)}
                  />
                  {errors.label ? (
                    <span role="alert" className="mt-1 block text-[10px] text-coral">
                      {errors.label.message}
                    </span>
                  ) : null}
                </label>

                <label className="block text-[11px] font-semibold text-muted">
                  Categoria
                  <select {...register('category')} className="public-input mt-1">
                    {VAULT_CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {VAULT_CATEGORY_LABELS[category]}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block text-[11px] font-semibold text-muted">
                  Usuário ou identificador (opcional)
                  <input
                    {...register('username')}
                    className="public-input mt-1"
                    placeholder="usuario-ficticio"
                    autoComplete="off"
                  />
                  {errors.username ? (
                    <span role="alert" className="mt-1 block text-[10px] text-coral">
                      {errors.username.message}
                    </span>
                  ) : null}
                </label>

                <label className="block text-[11px] font-semibold text-muted">
                  Valor do segredo
                  <textarea
                    {...register('value')}
                    className="public-input mt-1 min-h-[80px] resize-y font-mono text-[12px]"
                    placeholder="Somente dado fictício de demonstração"
                    autoComplete="off"
                    aria-invalid={Boolean(errors.value)}
                  />
                  {errors.value ? (
                    <span role="alert" className="mt-1 block text-[10px] text-coral">
                      {errors.value.message}
                    </span>
                  ) : null}
                </label>

                <label className="block text-[11px] font-semibold text-muted">
                  Nota (opcional)
                  <textarea
                    {...register('note')}
                    className="public-input mt-1 min-h-[56px] resize-y text-[12px]"
                    placeholder="Contexto de uso, prazo fictício..."
                  />
                  {errors.note ? (
                    <span role="alert" className="mt-1 block text-[10px] text-coral">
                      {errors.note.message}
                    </span>
                  ) : null}
                </label>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="tap inline-flex items-center gap-xs rounded-btn border border-gold/40 bg-gold/15 px-sm py-2 text-[11px] font-semibold text-gold-light transition hover:bg-gold/25 disabled:opacity-40"
                >
                  <Plus size={14} aria-hidden="true" />
                  {isSubmitting ? 'Cifrando...' : 'Cifrar e guardar'}
                </button>
              </form>
            </section>

            <section className="glass rounded-card border border-ivory/10 p-md">
              <div className="flex items-center justify-between gap-sm">
                <div className="flex items-center gap-xs text-ivory font-label text-label-sm">
                  <KeyRound size={14} className="text-cyan" aria-hidden="true" />
                  Segredos guardados
                </div>
                <span className="text-[10px] text-muted">{secrets.length} item(ns)</span>
              </div>

              {secrets.length === 0 ? (
                <p className="mt-md text-[11px] leading-relaxed text-muted">
                  Nenhum segredo cadastrado. Adicione um dado fictício para experimentar o fluxo de
                  cifragem, revelação e remoção.
                </p>
              ) : (
                <ul className="mt-sm flex flex-col gap-sm">
                  {secrets.map((secret) => {
                    const payload = revealed[secret.id];
                    return (
                      <li
                        key={secret.id}
                        className="rounded-md border border-ivory/10 bg-deep-navy/60 p-sm"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-sm">
                          <div className="min-w-0">
                            <p className="font-label text-[12px] font-semibold text-ivory break-words">
                              {secret.label}
                            </p>
                            <p className="text-[10px] text-muted">
                              {VAULT_CATEGORY_LABELS[secret.category]} · atualizado em{' '}
                              {formatSecurityTimestamp(secret.updatedAt)}
                            </p>
                          </div>
                          <div className="flex flex-wrap gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                payload ? hideSecret(secret.id) : void revealSecret(secret)
                              }
                              className="tap inline-flex items-center gap-1 rounded-sm border border-ivory/15 px-1.5 py-1 text-[10px] text-ivory/75 hover:bg-surface/60"
                              aria-label={`${payload ? 'Ocultar' : 'Revelar'} ${secret.label}`}
                            >
                              {payload ? <EyeOff size={11} aria-hidden="true" /> : <Eye size={11} aria-hidden="true" />}
                              {payload ? 'Ocultar' : 'Revelar'}
                            </button>
                            <button
                              type="button"
                              onClick={() => void copySecret(secret)}
                              className="tap inline-flex items-center gap-1 rounded-sm border border-ivory/15 px-1.5 py-1 text-[10px] text-ivory/75 hover:bg-surface/60"
                              aria-label={`Copiar ${secret.label}`}
                            >
                              <Copy size={11} aria-hidden="true" />
                              {copiedId === secret.id ? 'Copiado' : 'Copiar'}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                confirmDeleteId === secret.id
                                  ? void removeSecret(secret)
                                  : setConfirmDeleteId(secret.id)
                              }
                              className={`tap inline-flex items-center gap-1 rounded-sm border px-1.5 py-1 text-[10px] ${
                                confirmDeleteId === secret.id
                                  ? 'border-coral/60 bg-coral/20 text-coral'
                                  : 'border-ivory/15 text-muted hover:text-coral'
                              }`}
                              aria-label={`Excluir ${secret.label}`}
                            >
                              <Trash2 size={11} aria-hidden="true" />
                              {confirmDeleteId === secret.id ? 'Confirmar' : 'Excluir'}
                            </button>
                          </div>
                        </div>

                        <div className="mt-sm rounded-sm border border-ivory/10 bg-midnight/70 p-xs">
                          <p className="break-all font-mono text-[11px] text-ivory/80">
                            {payload ? payload.value : maskSecretValue(secret.label)}
                          </p>
                          {payload?.username ? (
                            <p className="mt-1 text-[10px] text-muted">
                              usuário: <span className="font-mono text-ivory/75">{payload.username}</span>
                            </p>
                          ) : null}
                          {payload?.note ? (
                            <p className="mt-1 text-[10px] text-muted">nota: {payload.note}</p>
                          ) : null}
                        </div>
                        {confirmDeleteId === secret.id ? (
                          <p className="mt-1 text-[10px] text-coral">
                            Clique em “Confirmar” para excluir definitivamente. A ação será
                            registrada na auditoria.
                          </p>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>
        </>
      ) : null}

      <section className="rounded-card border border-ivory/10 bg-deep-navy/40 p-md text-[10px] leading-relaxed text-muted">
        <p className="flex items-start gap-xs">
          <ShieldAlert size={13} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>
            Fronteira de segurança: demonstração local, sem autenticação real, sem RLS, sem
            armazenamento de servidor e sem auditoria remota. A chave existe apenas na memória desta
            aba enquanto o cofre está desbloqueado; recarregar a página exige a frase novamente. O
            conteúdo cifrado fica em <code className="font-mono">localStorage</code> e pode ser
            apagado pelo próprio navegador.
          </span>
        </p>
      </section>
    </div>
  );
}
