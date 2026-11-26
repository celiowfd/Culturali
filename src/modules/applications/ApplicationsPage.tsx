import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Award, Bell, Bot, ChevronRight, Compass, FilePenLine, Search, Send, Trash2 } from 'lucide-react';
import { APPLICATION_STAGES, useWorkspace } from '@/app/providers';
import type { Application, ApplicationStage } from '@/app/providers';
import { Field } from '@/components/ui/Field';
import { media } from '@/lib/media';
import { analysisSchema } from './schemas';
import type { AnalysisValues } from './schemas';
import { analyzeFit } from './utils';
import type { FitResult } from './utils';

const stageMeta = {
  triagem: { label: 'Mapeados', icon: Compass, accent: '#9AADC0', border: 'border-ivory/15', badge: 'bg-dark-blue-surface' },
  elaboracao: { label: 'Em Elaboração', icon: FilePenLine, accent: '#3B82F6', border: 'border-electric/35', badge: 'bg-electric/20' },
  inscritos: { label: 'Inscritos', icon: Send, accent: '#8B5CF6', border: 'border-violet/35', badge: 'bg-violet/20' },
  aprovados: { label: 'Aprovados', icon: Award, accent: '#10D9A3', border: 'border-mint/35', badge: 'bg-mint/20' },
} as const;

const docsByStage: Record<ApplicationStage, string> = {
  triagem: 'Docs: 2/6',
  elaboracao: 'Docs: 5/6',
  inscritos: '#MG-4021 · Em análise',
  aprovados: 'Prestação: 60%',
};

const progressByStage: Record<ApplicationStage, string> = {
  triagem: 'w-1/3',
  elaboracao: 'w-5/6',
  inscritos: 'w-full',
  aprovados: 'w-3/5',
};

const defaults: AnalysisValues = {
  edital: 'Fomento à circulação de shows musicais autorais em teatros e praças de Minas Gerais. É necessário anexar planilha orçamentária.',
  perfil: 'João Silva (MEI · Oliveira/MG), 8 anos de trajetória musical, portfólio com shows autorais e oficinas de percussão.',
};

const initialChecklist = [
  { label: 'Certidões Negativas (CND)', done: true },
  { label: 'Currículo & Portfólio', done: true },
  { label: 'Planilha Orçamentária', done: false },
];

const inputClass = 'w-full rounded-btn bg-dark-blue-surface border border-ivory/15 p-sm text-body-sm text-ivory focus:border-gold focus:outline-none';

export function ApplicationsPage() {
  const { applications, moveApplication, removeApplication, notify } = useWorkspace();
  const [fitResult, setFitResult] = useState<FitResult | null>(null);
  const [checklist, setChecklist] = useState(initialChecklist);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AnalysisValues>({ resolver: zodResolver(analysisSchema), defaultValues: defaults });

  const onSubmit = (values: AnalysisValues) => {
    setFitResult(analyzeFit(values.edital, values.perfil));
    notify('Análise heurística concluída nesta sessão.');
  };

  const toggleDocument = (index: number) => {
    setChecklist((current) => current.map((item, position) => (position === index ? { ...item, done: !item.done } : item)));
  };

  return (
    <div className="flex flex-col gap-md">
      <header className="rounded-xl bg-deep-navy/85 backdrop-blur-xl border border-ivory/15 p-lg flex flex-wrap items-center justify-between gap-md shadow-xl">
        <div>
          <h1 className="font-headline text-headline-lg text-ivory">Gestão de Inscrições</h1>
          <p className="font-body text-body-sm text-secondary-text">Da descoberta do edital à aprovação do seu projeto.</p>
        </div>
        <div className="flex items-center gap-sm">
          <button type="button" aria-label="Buscar inscrições" onClick={() => notify('Busca de inscrições disponível na próxima frente.')} className="tap w-9 h-9 rounded-pill bg-midnight/75 border border-ivory/20 flex items-center justify-center text-ivory hover:border-gold/50">
            <Search size={16} aria-hidden="true" />
          </button>
          <button type="button" aria-label="Notificações" onClick={() => notify('Sem novas notificações nesta demonstração.')} className="tap relative w-9 h-9 rounded-pill bg-midnight/75 border border-ivory/20 flex items-center justify-center text-ivory hover:border-gold/50">
            <Bell size={16} aria-hidden="true" />
            <span className="w-2 h-2 rounded-pill bg-cyan absolute top-2 right-2" />
          </button>
          <div className="flex items-center gap-sm pl-xs pr-md py-xs rounded-pill bg-midnight/80 border border-ivory/20">
            <img src={media.avatar} alt="João Silva" className="w-7 h-7 rounded-pill object-cover border border-gold/60" />
            <div className="text-left hidden sm:block">
              <div className="font-label text-label-sm text-ivory leading-tight">João Silva</div>
              <div className="font-body text-label-sm text-secondary-text leading-tight">Agente Cultural</div>
            </div>
          </div>
        </div>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-sm items-stretch" aria-label="Funil de inscrições">
        {APPLICATION_STAGES.map((stage, index) => {
          const meta = stageMeta[stage];
          const items = applications.filter((item) => item.stage === stage);
          const Icon = meta.icon;
          const nextStage = APPLICATION_STAGES[index + 1];
          return (
            <div key={stage} className={`rounded-lg bg-deep-navy/85 backdrop-blur-xl border ${meta.border} p-sm flex flex-col gap-sm`}>
              <header className="flex items-center justify-between px-xs">
                <div className="flex items-center gap-xs">
                  <Icon size={16} style={{ color: meta.accent }} aria-hidden="true" />
                  <h2 className="font-label text-label-md text-ivory">{meta.label}</h2>
                </div>
                <span className={`px-sm py-xs rounded-pill ${meta.badge} text-ivory font-mono text-mono-sm tabular-nums`}>{items.length}</span>
              </header>
              {items.map((item) => (
                <ApplicationCard
                  key={item.id}
                  item={item}
                  accent={meta.accent}
                  nextStage={nextStage}
                  onAdvance={() => nextStage && moveApplication(item.id, nextStage)}
                  onRemove={() => removeApplication(item.id)}
                  progress={progressByStage[stage]}
                />
              ))}
              {items.length === 0 && <p className="font-body text-label-sm text-secondary-text px-xs py-md">Nenhuma candidatura nesta etapa.</p>}
            </div>
          );
        })}
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-12 gap-md items-start">
        <form onSubmit={handleSubmit(onSubmit)} className="xl:col-span-7 rounded-lg bg-deep-navy/85 backdrop-blur-xl border border-violet/35 p-md shadow-xl flex flex-col gap-sm">
          <header className="flex flex-wrap items-center justify-between gap-sm">
            <div>
              <h2 className="font-title text-title-md text-ivory">Análise de Aderência ao Edital</h2>
              <p className="font-body text-label-sm text-secondary-text">Compare o edital com seu perfil antes do envio.</p>
            </div>
            <button type="submit" className="tap px-md py-xs rounded-pill cyan-gradient font-label text-label-sm shrink-0">
              Analisar com Chiquitinho
            </button>
          </header>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-sm">
            <Field label="Texto do edital" error={errors.edital?.message}>
              <textarea {...register('edital')} rows={3} className={inputClass} aria-label="Texto do edital" />
            </Field>
            <Field label="Perfil do artista/projeto" error={errors.perfil?.message}>
              <textarea {...register('perfil')} rows={3} className={inputClass} aria-label="Perfil do artista ou projeto" />
            </Field>
          </div>

          <div className="rounded-btn bg-dark-blue-surface border border-cyan/30 p-sm flex items-center gap-md">
            <div className="w-16 h-16 rounded-pill bg-cyan/15 border-2 border-cyan shrink-0 flex flex-col items-center justify-center">
              <span className="font-headline text-headline-sm text-ivory tabular-nums leading-none">{fitResult?.score ?? '--'}%</span>
              <span className="font-label text-label-sm text-cyan">Fit</span>
            </div>
            <div className="flex flex-col gap-xs min-w-0">
              <div className="font-label text-label-md text-ivory">{fitResult?.label ?? 'Aguardando análise'}</div>
              <p className="font-body text-label-sm text-secondary-text">
                {fitResult
                  ? `${fitResult.notes.join(' ')} ${fitResult.missing.length ? `Falta anexar: ${fitResult.missing.join(', ')}.` : 'Documentos básicos informados.'} Não garante elegibilidade; revise o edital oficial.`
                  : 'Heurística local e determinística. Não é IA, não valida elegibilidade e não substitui a leitura do edital oficial.'}
              </p>
            </div>
          </div>
        </form>

        <article className="xl:col-span-5 rounded-lg bg-deep-navy/85 backdrop-blur-xl border border-ivory/15 p-md shadow-xl flex flex-col gap-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-md text-ivory">Checklist — Sons da Estrada</h2>
            <span className="font-mono text-mono-sm text-gold-light tabular-nums">
              {checklist.filter((item) => item.done).length}/{checklist.length}
            </span>
          </div>
          <div className="flex flex-col gap-xs">
            {checklist.map((item, index) => (
              <label key={item.label} className={`flex items-center justify-between p-sm rounded-sm bg-dark-blue-surface border ${item.done ? 'border-ivory/10' : 'border-coral/30'}`}>
                <span className="flex items-center gap-sm font-body text-label-sm text-ivory">
                  <input type="checkbox" checked={item.done} onChange={() => toggleDocument(index)} className="accent-mint" />
                  {item.label}
                </span>
                <span className={`font-label text-label-sm ${item.done ? 'text-mint' : 'text-coral'}`}>{item.done ? 'Pronto' : 'Pendente'}</span>
              </label>
            ))}
          </div>
          <p className="font-body text-label-sm text-secondary-text">Lista ilustrativa. Itens reais dependem de cada edital oficial.</p>
        </article>
      </section>

      <div className="flex items-center gap-sm text-[10px] text-secondary-text">
        <Bot size={14} aria-hidden="true" />
        Transições de etapa são explícitas e restritas ao estado em memória desta sessão.
      </div>
    </div>
  );
}

interface ApplicationCardProps {
  item: Application;
  accent: string;
  nextStage?: ApplicationStage;
  progress: string;
  onAdvance: () => void;
  onRemove: () => void;
}

function ApplicationCard({ item, accent, nextStage, progress, onAdvance, onRemove }: ApplicationCardProps) {
  return (
    <article className="rounded-btn bg-dark-blue-surface border border-ivory/15 p-sm flex flex-col gap-xs">
      <span className="font-label text-label-sm" style={{ color: accent }}>{item.opportunityId ? 'Demonstração · Edital' : 'Projeto · Demonstração'}</span>
      <h3 className="font-label text-label-lg text-ivory">{item.title}</h3>
      <div className="flex items-center justify-between font-body text-label-sm text-secondary-text">
        <span>{docsByStage[item.stage]}</span>
        {typeof item.fit === 'number' && <span className="tabular-nums">Fit {item.fit}%</span>}
      </div>
      <div className="h-1.5 w-full rounded-pill bg-midnight">
        <div className={`h-full rounded-pill ${progress}`} style={{ background: accent }} />
      </div>
      <div className="flex items-center justify-between gap-xs pt-xs">
        {nextStage ? (
          <button type="button" onClick={onAdvance} className="tap inline-flex items-center gap-xs font-label text-label-sm text-gold-light hover:underline">
            Avançar para {stageMeta[nextStage].label} <ChevronRight size={13} aria-hidden="true" />
          </button>
        ) : (
          <span className="font-label text-label-sm text-mint">Etapa final</span>
        )}
        <button type="button" onClick={onRemove} aria-label={`Remover ${item.title}`} className="tap w-7 h-7 rounded-pill glass flex items-center justify-center">
          <Trash2 size={13} style={{ color: '#FF6384' }} aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
