import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Filter,
  Link2,
  RefreshCw,
  ScrollText,
  Search,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useDemoAuth } from '@/app/demo-auth';
import {
  AUDIT_ACTIONS,
  AUDIT_CATEGORIES,
  auditActionLabel,
  downloadAuditTrail,
  getAuditTrail,
  readAuditStore,
  recordAudit,
  subscribeAudit,
  verifyAuditStore,
  type AuditCategory,
  type AuditEntry,
  type AuditSeverity,
  type AuditVerification,
} from './audit';
import { formatSecurityTimestamp, shortHash } from './security-format';

const severityStyles: Record<AuditSeverity, string> = {
  info: 'border-cyan/30 bg-cyan/10 text-cyan',
  warning: 'border-gold/40 bg-gold/10 text-gold-light',
  critical: 'border-coral/40 bg-coral/10 text-coral',
};

const severityLabels: Record<AuditSeverity, string> = {
  info: 'INFO',
  warning: 'ATENÇÃO',
  critical: 'CRÍTICO',
};

function SeverityBadge({ severity }: { severity: AuditSeverity }) {
  return (
    <span
      className={`inline-flex rounded-pill border px-1.5 py-0.5 text-[9px] font-bold ${severityStyles[severity]}`}
    >
      {severityLabels[severity]}
    </span>
  );
}

export function AuditPage() {
  const { session } = useDemoAuth();
  const [entries, setEntries] = useState<AuditEntry[]>(() => getAuditTrail());
  const [verification, setVerification] = useState<AuditVerification | null>(null);
  const [checking, setChecking] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<AuditCategory | 'all'>('all');
  const [severity, setSeverity] = useState<AuditSeverity | 'all'>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const runVerification = useCallback(
    async (logEvent: boolean) => {
      setChecking(true);
      const result = await verifyAuditStore(readAuditStore());
      setVerification(result);
      setEntries(getAuditTrail());
      setChecking(false);
      if (logEvent && session) {
        try {
          await recordAudit({
            action: AUDIT_ACTIONS.AUDIT_VERIFY,
            actor: { name: session.user.name, email: session.user.email, role: session.user.role },
            summary: result.ok
              ? 'Integridade da trilha local verificada com sucesso.'
              : 'Falha de integridade detectada na trilha local.',
            resource: '/app/admin/auditoria',
            metadata: {
              ok: result.ok,
              checked: result.checked,
              brokenAt: result.brokenAt ?? -1,
              reason: result.reason ?? null,
            },
            severity: result.ok ? 'info' : 'critical',
          });
        } catch {
          // A verificação continua válida mesmo se o registro do evento falhar.
        }
      }
    },
    [session],
  );

  useEffect(() => {
    void runVerification(false);
    return subscribeAudit(() => setEntries(getAuditTrail()));
  }, [runVerification]);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return [...entries].reverse().filter((entry) => {
      if (category !== 'all' && entry.category !== category) return false;
      if (severity !== 'all' && entry.severity !== severity) return false;
      if (!normalized) return true;
      const haystack = [
        entry.action,
        auditActionLabel(entry.action),
        entry.actor.name,
        entry.actor.email,
        entry.summary,
        entry.resource ?? '',
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalized);
    });
  }, [category, entries, query, severity]);

  const selected = useMemo(
    () => entries.find((entry) => entry.id === selectedId) ?? null,
    [entries, selectedId],
  );

  const criticalCount = entries.filter((entry) => entry.severity === 'critical').length;
  const warningCount = entries.filter((entry) => entry.severity === 'warning').length;
  const lastEvent = entries.length > 0 ? entries[entries.length - 1] : null;
  const today = new Date().toISOString().slice(0, 10);
  const todayCount = entries.filter((entry) => entry.at.slice(0, 10) === today).length;

  async function handleVerify() {
    setNotice(null);
    await runVerification(true);
  }

  async function handleExport() {
    if (!session) return;
    setNotice(null);
    try {
      await recordAudit({
        action: AUDIT_ACTIONS.AUDIT_EXPORT,
        actor: { name: session.user.name, email: session.user.email, role: session.user.role },
        summary: 'Exportação da trilha local de auditoria em JSON.',
        resource: '/app/admin/auditoria',
        severity: 'warning',
        metadata: { entryCount: entries.length },
      });
    } catch {
      // Segue com a exportação mesmo se o evento não puder ser gravado.
    }
    const store = readAuditStore();
    const result = await verifyAuditStore(store);
    setVerification(result);
    setEntries(store.entries);
    const ok = downloadAuditTrail(store, result);
    setNotice(
      ok
        ? `JSON gerado com ${store.entries.length} eventos. Cadeia ${result.ok ? 'íntegra' : 'com falha'}.`
        : 'Download indisponível neste navegador.',
    );
  }

  return (
    <div className="flex flex-col gap-lg pb-xl">
      <section className="glass-strong rounded-card border border-gold/20 p-lg">
        <div className="flex flex-col gap-md lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-sm max-w-3xl">
            <p className="font-label text-[11px] uppercase tracking-[0.18em] text-gold-light">
              Admin master · Segurança
            </p>
            <h1 className="font-display text-display-sm text-ivory">Auditoria</h1>
            <p className="text-body-sm text-ivory/75 leading-relaxed">
              Trilha local dos eventos sensíveis desta demonstração, encadeada por hash para
              evidenciar adulteração. Serve para estudo de interface e de modelo de dados;{' '}
              <strong className="text-ivory">
                não é a auditoria do BFF, não tem validade jurídica
              </strong>{' '}
              e não comprova autenticação real.
            </p>
            <div className="flex items-start gap-sm rounded-md border border-amber-400/30 bg-amber-500/10 p-sm text-[11px] text-amber-200">
              <ShieldAlert size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
              <p>
                Dados em <code className="font-mono">localStorage</code> (chave{' '}
                <code className="font-mono">culturali.security.audit.v1</code>), limite de 500
                eventos. A guarda de Admin master é apenas de UX (ADR-0007); a autorização real
                pertence ao BFF.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-sm min-w-[280px]">
            <div className="glass rounded-md border border-ivory/10 p-sm">
              <div className="text-[10px] uppercase tracking-wide text-muted">Eventos</div>
              <div className="font-display text-headline-md text-ivory">{entries.length}</div>
            </div>
            <div className="glass rounded-md border border-coral/20 p-sm">
              <div className="text-[10px] uppercase tracking-wide text-muted">Críticos</div>
              <div className="font-display text-headline-md text-coral">{criticalCount}</div>
            </div>
            <div className="glass rounded-md border border-gold/20 p-sm">
              <div className="text-[10px] uppercase tracking-wide text-muted">Atenção</div>
              <div className="font-display text-headline-md text-gold-light">{warningCount}</div>
            </div>
            <div className="glass rounded-md border border-ivory/10 p-sm">
              <div className="text-[10px] uppercase tracking-wide text-muted">Hoje</div>
              <div className="font-display text-headline-md text-ivory">{todayCount}</div>
            </div>
          </div>
        </div>
      </section>

      <section className="glass rounded-card border border-ivory/10 p-md flex flex-col gap-sm">
        <div className="flex flex-col gap-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-sm">
            <span
              className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${
                verification?.ok
                  ? 'border-mint/40 bg-mint/10 text-mint'
                  : verification
                    ? 'border-coral/40 bg-coral/10 text-coral'
                    : 'border-ivory/20 bg-surface/60 text-muted'
              }`}
            >
              {verification?.ok ? (
                <CheckCircle2 size={18} aria-hidden="true" />
              ) : (
                <AlertTriangle size={18} aria-hidden="true" />
              )}
            </span>
            <div>
              <p className="font-label text-label-sm text-ivory">
                {verification
                  ? verification.ok
                    ? 'Cadeia de hashes íntegra'
                    : 'Falha de integridade detectada'
                  : 'Integridade ainda não verificada'}
              </p>
              <p className="text-[11px] text-muted">
                {verification
                  ? verification.ok
                    ? `${verification.checked} eventos conferidos · ${verification.algorithm ?? 'hash local'}`
                    : `Evento ${typeof verification.brokenAt === 'number' ? verification.brokenAt + 1 : '?'}: ${verification.reason ?? 'adulteração'}`
                  : 'Execute a verificação para recalcular os hashes.'}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-sm">
            <button
              type="button"
              onClick={() => void handleVerify()}
              disabled={checking}
              className="tap inline-flex items-center gap-xs rounded-btn border border-cyan/35 bg-cyan/10 px-sm py-2 text-[11px] font-semibold text-cyan transition hover:bg-cyan/20 disabled:opacity-60"
            >
              <RefreshCw size={14} className={checking ? 'animate-spin' : ''} aria-hidden="true" />
              {checking ? 'Verificando...' : 'Verificar integridade'}
            </button>
            <button
              type="button"
              onClick={() => void handleExport()}
              disabled={entries.length === 0}
              className="tap inline-flex items-center gap-xs rounded-btn border border-gold/35 bg-gold/10 px-sm py-2 text-[11px] font-semibold text-gold-light transition hover:bg-gold/20 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Download size={14} aria-hidden="true" />
              Exportar JSON
            </button>
          </div>
        </div>
        {notice ? (
          <p className="rounded-sm border border-ivory/10 bg-deep-navy/60 px-sm py-1.5 text-[11px] text-ivory/80">
            {notice}
          </p>
        ) : null}
      </section>

      <section className="glass rounded-card border border-ivory/10 p-md flex flex-col gap-sm">
        <div className="flex items-center gap-xs text-ivory font-label text-label-sm">
          <Filter size={14} aria-hidden="true" />
          Filtros
        </div>
        <div className="grid gap-sm md:grid-cols-3">
          <label className="flex flex-col gap-1 text-[11px] text-muted">
            Busca
            <div className="relative">
              <Search
                size={14}
                className="absolute left-sm top-1/2 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="input w-full pl-8"
                placeholder="Ação, pessoa, recurso, resumo..."
                aria-label="Buscar eventos de auditoria"
              />
            </div>
          </label>
          <label className="flex flex-col gap-1 text-[11px] text-muted">
            Categoria
            <select
              className="input"
              value={category}
              onChange={(event) => setCategory(event.target.value as AuditCategory | 'all')}
              aria-label="Filtrar por categoria"
            >
              <option value="all">Todas</option>
              {AUDIT_CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-[11px] text-muted">
            Severidade
            <select
              className="input"
              value={severity}
              onChange={(event) => setSeverity(event.target.value as AuditSeverity | 'all')}
              aria-label="Filtrar por severidade"
            >
              <option value="all">Todas</option>
              <option value="info">Info</option>
              <option value="warning">Atenção</option>
              <option value="critical">Crítico</option>
            </select>
          </label>
        </div>
        <p className="flex items-center gap-xs text-[11px] text-muted">
          <ScrollText size={13} aria-hidden="true" />
          {filtered.length} de {entries.length} eventos
          {lastEvent ? ` · último em ${formatSecurityTimestamp(lastEvent.at)}` : ''}
        </p>
      </section>

      <section className="grid gap-md xl:grid-cols-[1.55fr_1fr]">
        <div className="glass rounded-card border border-ivory/10 overflow-hidden">
          <div className="max-h-[560px] overflow-auto">
            <table className="w-full min-w-[620px] border-collapse text-left">
              <caption className="sr-only">Eventos da trilha de auditoria local</caption>
              <thead className="sticky top-0 z-10 bg-deep-navy/95 backdrop-blur">
                <tr className="text-[10px] uppercase tracking-wide text-muted">
                  <th scope="col" className="px-sm py-2 font-semibold">Quando</th>
                  <th scope="col" className="px-sm py-2 font-semibold">Evento</th>
                  <th scope="col" className="px-sm py-2 font-semibold">Pessoa</th>
                  <th scope="col" className="px-sm py-2 font-semibold">Severidade</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((entry) => (
                  <tr
                    key={entry.id}
                    onClick={() => setSelectedId(entry.id)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        setSelectedId(entry.id);
                      }
                    }}
                    tabIndex={0}
                    aria-selected={selectedId === entry.id}
                    className={`cursor-pointer border-t border-ivory/5 align-top transition-colors focus:outline-none focus:ring-1 focus:ring-cyan/50 ${
                      selectedId === entry.id ? 'bg-gold/10' : 'hover:bg-surface/40'
                    }`}
                  >
                    <td className="px-sm py-2 font-mono text-[10px] text-muted whitespace-nowrap">
                      {formatSecurityTimestamp(entry.at)}
                      <span className="block text-[9px] text-muted/70">#{entry.sequence}</span>
                    </td>
                    <td className="px-sm py-2">
                      <span className="block font-label text-[11px] font-semibold text-ivory">
                        {auditActionLabel(entry.action)}
                      </span>
                      <span className="block text-[10px] text-muted">{entry.summary}</span>
                      <span className="mt-0.5 inline-flex items-center gap-1 font-mono text-[9px] text-muted/70">
                        <Link2 size={9} aria-hidden="true" />
                        {entry.category} · {shortHash(entry.hash)}
                      </span>
                    </td>
                    <td className="px-sm py-2">
                      <span className="block text-[11px] text-ivory/85">{entry.actor.name}</span>
                      <span className="block text-[10px] text-muted">{entry.actor.email}</span>
                      <span className="block font-mono text-[9px] text-muted/70">{entry.actor.role}</span>
                    </td>
                    <td className="px-sm py-2">
                      <SeverityBadge severity={entry.severity} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 ? (
              <div className="px-md py-xl text-center text-[12px] text-muted">
                Nenhum evento encontrado. Ações como login, anexo de documento, exportação de PDF,
                alteração no CMS e uso do cofre geram registros.
              </div>
            ) : null}
          </div>
        </div>

        <aside className="glass rounded-card border border-ivory/10 p-md min-h-[240px]">
          <div className="flex items-center gap-xs text-ivory font-label text-label-sm">
            <ShieldCheck size={14} className="text-gold-light" aria-hidden="true" />
            Detalhe do evento
          </div>
          {selected ? (
            <div className="mt-sm flex flex-col gap-sm">
              <div className="space-y-1">
                <p className="font-label text-[11px] font-semibold text-ivory">
                  {auditActionLabel(selected.action)}
                </p>
                <p className="text-[11px] text-ivory/75">{selected.summary}</p>
                <p className="text-[10px] text-muted">
                  {formatSecurityTimestamp(selected.at)} · {selected.actor.name} ({selected.actor.email})
                </p>
                {selected.resource ? (
                  <p className="text-[10px] text-muted">
                    Recurso: <span className="font-mono text-ivory/70">{selected.resource}</span>
                  </p>
                ) : null}
                {selected.reason ? (
                  <p className="text-[10px] text-muted">Justificativa: {selected.reason}</p>
                ) : null}
              </div>

              <div>
                <p className="mb-1 text-[10px] uppercase tracking-wide text-muted">Metadados redigidos</p>
                <pre className="max-h-40 overflow-auto rounded-sm border border-ivory/10 bg-midnight/70 p-sm font-mono text-[10px] leading-relaxed text-ivory/75">
{JSON.stringify(selected.metadata, null, 2)}
                </pre>
              </div>

              <div className="space-y-1 border-t border-ivory/10 pt-sm">
                <p className="text-[10px] uppercase tracking-wide text-muted">Cadeia de integridade</p>
                <p className="break-all font-mono text-[9px] text-muted">
                  algoritmo: {selected.algorithm}
                  <br />
                  anterior: {selected.prevHash}
                  <br />
                  hash: {selected.hash}
                </p>
              </div>
            </div>
          ) : (
            <p className="mt-sm text-[11px] leading-relaxed text-muted">
              Selecione um evento na tabela para ver metadados redigidos, justificativa e hashes.
              Valores de senha, token, chave e segredo são removidos antes da gravação.
            </p>
          )}
        </aside>
      </section>
    </div>
  );
}
