import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Boxes,
  CheckCircle2,
  CircleSlash2,
  Filter,
  HardDrive,
  Info,
  Package,
  PlugZap,
  Power,
  Search,
  ShieldAlert,
} from 'lucide-react';
import {
  CMS_TOOL_CATALOG,
  CMS_TOOL_CATEGORIES,
  type CmsCategory,
  type CmsTool,
} from './catalog';
import {
  countActiveTools,
  getToolStatus,
  readCmsToolState,
  setCmsToolStatus,
  type CmsToolStateMap,
} from './cmsStore';
import { useDemoAuth } from '@/app/demo-auth';
import { AUDIT_ACTIONS, recordAudit } from '@/modules/security/audit';

type KindFilter = 'all' | CmsTool['kind'];
type StatusFilter = 'all' | 'active' | 'inactive';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb.toFixed(1)} MB`;
  return `${(mb / 1024).toFixed(2)} GB`;
}

function executionLabel(tool: CmsTool): string {
  return tool.execution === 'wordpress_php'
    ? 'Requer runtime WordPress/PHP'
    : 'Asset/template de referência';
}

function StatusBadge({ active }: { active: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-pill px-sm py-1 text-[10px] font-semibold ${
        active
          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/30'
          : 'bg-ivory/5 text-muted border border-ivory/10'
      }`}
    >
      {active ? <CheckCircle2 size={12} aria-hidden="true" /> : <CircleSlash2 size={12} aria-hidden="true" />}
      {active ? 'Ativo no Culturali' : 'Inativo'}
    </span>
  );
}

function ToolCard({
  tool,
  active,
  onToggle,
}: {
  tool: CmsTool;
  active: boolean;
  onToggle: (tool: CmsTool) => void;
}) {
  return (
    <article className="glass rounded-card p-md flex flex-col gap-sm border border-ivory/10">
      <div className="flex items-start justify-between gap-sm">
        <div className="min-w-0">
          <div className="flex items-center gap-xs flex-wrap">
            <h3 className="font-label text-label-md text-ivory font-semibold truncate">{tool.name}</h3>
            {tool.version ? (
              <span className="rounded-pill bg-gold/10 border border-gold/25 px-xs py-0.5 text-[10px] text-gold-light font-mono">
                v{tool.version}
              </span>
            ) : null}
          </div>
          <p className="text-[11px] text-muted mt-1">{tool.category} · {tool.kind}</p>
        </div>
        <StatusBadge active={active} />
      </div>

      <p className="text-label-sm text-ivory/80 leading-relaxed">{tool.description}</p>

      <div className="flex flex-wrap gap-1">
        {tool.capabilities.map((cap) => (
          <span key={cap} className="rounded-pill bg-surface/80 border border-ivory/10 px-xs py-0.5 text-[10px] text-muted">
            {cap}
          </span>
        ))}
      </div>

      <div className="rounded-md bg-deep-navy/60 border border-ivory/10 p-sm text-[11px] text-muted space-y-1">
        <div className="flex items-center gap-xs"><HardDrive size={12} aria-hidden="true" /><span className="truncate" title={tool.sourceRelativePath}>{tool.sourceRelativePath}</span></div>
        <div className="flex items-center gap-xs"><Package size={12} aria-hidden="true" /><span>{formatBytes(tool.bytes)} · modificado {tool.modified}</span></div>
        <div className="flex items-center gap-xs"><Info size={12} aria-hidden="true" /><span>{executionLabel(tool)}</span></div>
        {tool.notes ? <div className="text-gold-light/80">Nota: {tool.notes}</div> : null}
      </div>

      <div className="mt-auto pt-xs flex items-center justify-between gap-sm">
        <span className="text-[10px] text-muted">
          {tool.execution === 'wordpress_php'
            ? 'Ativar = disponibilizar no catálogo CMS (não executa PHP).'
            : 'Ativar = disponibilizar como referência interna.'}
        </span>
        <button
          type="button"
          onClick={() => onToggle(tool)}
          className={`tap inline-flex items-center gap-xs rounded-btn px-sm py-2 text-[11px] font-semibold border transition-colors ${
            active
              ? 'bg-red-500/10 border-red-400/30 text-red-300 hover:bg-red-500/20'
              : 'bg-gold/15 border-gold/35 text-gold-light hover:bg-gold/25'
          }`}
          aria-pressed={active}
          aria-label={`${active ? 'Desativar' : 'Ativar'} ${tool.name}`}
        >
          <Power size={14} aria-hidden="true" />
          {active ? 'Desativar' : 'Ativar'}
        </button>
      </div>
    </article>
  );
}

export function CmsAdminPage() {
  const { session } = useDemoAuth();
  const [state, setState] = useState<CmsToolStateMap>(() => readCmsToolState());
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CmsCategory | 'all'>('all');
  const [kind, setKind] = useState<KindFilter>('all');
  const [status, setStatus] = useState<StatusFilter>('all');

  const activeCount = useMemo(() => countActiveTools(state), [state]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CMS_TOOL_CATALOG.filter((tool) => {
      const toolStatus = getToolStatus(state, tool);
      if (category !== 'all' && tool.category !== category) return false;
      if (kind !== 'all' && tool.kind !== kind) return false;
      if (status !== 'all' && toolStatus !== status) return false;
      if (!q) return true;
      const hay = `${tool.name} ${tool.version ?? ''} ${tool.category} ${tool.description} ${tool.capabilities.join(' ')} ${tool.sourceRelativePath}`.toLowerCase();
      return hay.includes(q);
    });
  }, [category, kind, query, state, status]);

  function toggle(tool: CmsTool) {
    const current = getToolStatus(state, tool);
    const nextStatus = current === 'active' ? 'inactive' : 'active';
    setState((prev) => setCmsToolStatus(prev, tool.id, nextStatus));
    if (session) {
      void recordAudit({
        action: AUDIT_ACTIONS.CMS_TOOL_TOGGLE,
        actor: { name: session.user.name, email: session.user.email, role: session.user.role },
        summary: `Ferramenta "${tool.name}" ${nextStatus === 'active' ? 'ativada' : 'desativada'} no catálogo CMS demonstrativo.`,
        resource: `/app/admin/cms#${tool.id}`,
        reason: 'Alteração de disponibilidade no catálogo CMS demonstrativo.',
        metadata: {
          toolId: tool.id,
          before: current,
          after: nextStatus,
          execution: tool.execution,
        },
      }).catch(() => undefined);
    }
  }

  return (
    <div className="flex flex-col gap-lg pb-xl">
      <section className="glass-strong rounded-card p-lg border border-gold/20">
        <div className="flex flex-col gap-md lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-sm max-w-3xl">
            <p className="font-label text-[11px] uppercase tracking-[0.18em] text-gold-light">Admin / CMS</p>
            <h1 className="font-display text-display-sm text-ivory">Culturali Studio — Ferramentas & Plugins</h1>
            <p className="text-body-sm text-ivory/75 leading-relaxed">
              Catálogo interno importado do acervo WordPress/PackSites. Aqui você pode <strong className="text-ivory">ativar ou desativar</strong> ferramentas
              no contexto da aplicação. <strong className="text-gold-light">Ativar não executa código PHP/WordPress</strong>; registra disponibilidade para o Culturali Studio
              e para futuros adaptadores nativos/BFF autorizados.
            </p>
            <div className="flex items-start gap-sm rounded-md border border-amber-400/30 bg-amber-500/10 p-sm text-[11px] text-amber-200">
              <ShieldAlert size={16} className="shrink-0 mt-0.5" aria-hidden="true" />
              <p>
                Boundary: sem instalação WordPress, sem execução de plugin, sem banco WP, sem credenciais e sem persistência de servidor.
                O estado de ativação é local neste navegador (demo). ADR-0005/0012/0013/0007 permanecem vigentes.
              </p>
            </div>
            <Link
              to="/app/studio"
              className="tap inline-flex items-center gap-xs rounded-btn border border-gold/40 bg-gold/10 px-sm py-2 text-[11px] font-semibold text-gold-light transition hover:bg-gold/20"
            >
              Abrir editor visual de containers
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-sm min-w-[260px]">
            <div className="glass rounded-md p-sm border border-ivory/10">
              <div className="text-[10px] text-muted uppercase tracking-wide">Ferramentas</div>
              <div className="font-display text-headline-md text-ivory">{CMS_TOOL_CATALOG.length}</div>
            </div>
            <div className="glass rounded-md p-sm border border-emerald-400/20">
              <div className="text-[10px] text-muted uppercase tracking-wide">Ativas</div>
              <div className="font-display text-headline-md text-emerald-300">{activeCount}</div>
            </div>
            <div className="glass rounded-md p-sm border border-ivory/10 col-span-2">
              <div className="text-[10px] text-muted uppercase tracking-wide">Origem do inventário</div>
              <div className="font-mono text-[11px] text-ivory/80 break-all">D:\Google Drive\PackSites</div>
            </div>
          </div>
        </div>
      </section>

      <section className="glass rounded-card p-md border border-ivory/10 flex flex-col gap-sm">
        <div className="flex items-center gap-xs text-ivory font-label text-label-sm"><Filter size={14} aria-hidden="true" />Filtros</div>
        <div className="grid gap-sm md:grid-cols-2 xl:grid-cols-4">
          <label className="flex flex-col gap-1 text-[11px] text-muted">
            Busca
            <div className="relative">
              <Search size={14} className="absolute left-sm top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="input w-full pl-8"
                placeholder="Nome, versão, capacidade, caminho..."
                aria-label="Buscar ferramenta CMS"
              />
            </div>
          </label>
          <label className="flex flex-col gap-1 text-[11px] text-muted">
            Categoria
            <select className="input" value={category} onChange={(e) => setCategory(e.target.value as CmsCategory | 'all')} aria-label="Filtrar por categoria">
              <option value="all">Todas</option>
              {CMS_TOOL_CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-[11px] text-muted">
            Tipo
            <select className="input" value={kind} onChange={(e) => setKind(e.target.value as KindFilter)} aria-label="Filtrar por tipo">
              <option value="all">Todos</option>
              <option value="plugin">Plugin</option>
              <option value="theme">Tema</option>
              <option value="core">Core</option>
              <option value="template">Template/Kit</option>
              <option value="bundle">Pacote/Bundle</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-[11px] text-muted">
            Status
            <select className="input" value={status} onChange={(e) => setStatus(e.target.value as StatusFilter)} aria-label="Filtrar por status">
              <option value="all">Todos</option>
              <option value="active">Ativos</option>
              <option value="inactive">Inativos</option>
            </select>
          </label>
        </div>
      </section>

      <section className="flex items-center justify-between gap-sm">
        <div className="flex items-center gap-xs text-[11px] text-muted">
          <Boxes size={14} aria-hidden="true" />
          <span>{filtered.length} de {CMS_TOOL_CATALOG.length} ferramentas</span>
        </div>
        <div className="flex items-center gap-xs text-[11px] text-muted">
          <PlugZap size={14} aria-hidden="true" />
          <span>Estado salvo localmente: culturali.cms.tools.v1</span>
        </div>
      </section>

      <section className="grid gap-md md:grid-cols-2 2xl:grid-cols-3" aria-label="Catálogo de ferramentas CMS">
        {filtered.map((tool) => (
          <ToolCard
            key={tool.id}
            tool={tool}
            active={getToolStatus(state, tool) === 'active'}
            onToggle={toggle}
          />
        ))}
      </section>

      {filtered.length === 0 ? (
        <div className="glass rounded-card p-xl text-center text-muted border border-ivory/10">
          Nenhuma ferramenta encontrada com os filtros atuais.
        </div>
      ) : null}
    </div>
  );
}
