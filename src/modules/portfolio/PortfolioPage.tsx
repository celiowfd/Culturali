import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Check, Eye, FileDown, Image as ImageIcon, Layers, Plus, Video } from 'lucide-react';
import { PORTFOLIO_TEMPLATES, useWorkspace } from '@/app/providers';
import type { PortfolioTemplate } from '@/app/providers';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Field } from '@/components/ui/Field';
import { media } from '@/lib/media';
import { achievementSchema, extractYouTubeId, videoSchema } from './schemas';
import type { AchievementFormValues, VideoFormValues } from './schemas';

const achievementImages = [media.show, media.workshop, media.samba];

const templateStyles: Record<PortfolioTemplate, string> = {
  Minimalista: 'bg-ivory text-midnight border-ivory/30',
  'Editorial Cultural': 'bg-deep-navy text-ivory border-gold/60',
  'Vibrante / Musical': 'bg-dark-blue-surface text-ivory border-violet/50',
};

const inputClass = 'w-full glass rounded-input px-4 py-3 text-sm outline-none';

const achievementDefaults: AchievementFormValues = { title: '', year: '2026', place: '', evidence: true };
const videoDefaults: VideoFormValues = { title: '', url: '' };

export function PortfolioPage() {
  const { achievements, videos, template, addAchievement, addVideo, selectTemplate, notify } = useWorkspace();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [excludedIds, setExcludedIds] = useState<string[]>([]);
  const [previewOpen, setPreviewOpen] = useState(false);

  const achievementForm = useForm<AchievementFormValues>({ resolver: zodResolver(achievementSchema), defaultValues: achievementDefaults });
  const videoForm = useForm<VideoFormValues>({ resolver: zodResolver(videoSchema), defaultValues: videoDefaults });

  const included = achievements.filter((item) => !excludedIds.includes(item.id));

  const toggleIncluded = (id: string) => {
    setExcludedIds((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  };

  const onSubmitAchievement = (values: AchievementFormValues) => {
    addAchievement(values);
    achievementForm.reset(achievementDefaults);
    setSheetOpen(false);
  };

  const onSubmitVideo = (values: VideoFormValues) => {
    addVideo({ title: values.title, url: extractYouTubeId(values.url) ?? values.url });
    videoForm.reset(videoDefaults);
  };

  return (
    <div className="flex flex-col gap-xl">
      <header className="flex flex-wrap items-center justify-between gap-lg">
        <div>
          <h1 className="font-headline text-headline-lg text-ivory">Gerador de Portfólio Digital</h1>
          <p className="font-body text-body-md text-secondary-text">Sua trajetória merece ser vista, reconhecida e valorizada.</p>
        </div>
        <div className="flex flex-wrap items-center gap-sm">
          <button
            type="button"
            onClick={() => setPreviewOpen((current) => !current)}
            className="tap px-lg py-sm rounded-pill bg-deep-navy border border-ivory/15 text-ivory font-label text-label-md"
          >
            {previewOpen ? 'Ocultar prévia' : 'Pré-visualizar'}
          </button>
          <button
            type="button"
            onClick={() => notify('Exportação em PDF não disponível nesta frente demonstrativa.')}
            className="tap px-lg py-sm rounded-pill bg-deep-navy border border-gold/40 text-gold-light font-label text-label-md flex items-center gap-xs"
          >
            <FileDown size={14} aria-hidden="true" /> Gerar PDF
          </button>
          <button
            type="button"
            onClick={() => {
              achievementForm.reset(achievementDefaults);
              setSheetOpen(true);
            }}
            className="tap px-xl py-sm rounded-pill gold-gradient font-label text-label-lg shadow-lg"
          >
            + Nova Realização
          </button>
        </div>
      </header>

      <section className="flex flex-col gap-md">
        <h2 className="font-headline text-headline-sm text-ivory">Acervo de Realizações ({included.length} selecionadas)</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-lg">
          {achievements.map((item, index) => {
            const isIncluded = !excludedIds.includes(item.id);
            return (
              <article key={item.id} className={`rounded-lg bg-deep-navy/85 backdrop-blur-xl border overflow-hidden flex flex-col ${isIncluded ? 'border-gold/45' : 'border-ivory/15'}`}>
                <div className="relative">
                  <img src={achievementImages[index % achievementImages.length]} alt={item.title} className="w-full h-36 object-cover" />
                  <label className="absolute top-sm right-sm flex items-center gap-xs px-sm py-xs rounded-pill bg-midnight/90 border border-gold/50 cursor-pointer">
                    <input type="checkbox" checked={isIncluded} onChange={() => toggleIncluded(item.id)} className="accent-gold" />
                    <span className="font-label text-label-sm text-ivory">Incluir</span>
                  </label>
                </div>
                <div className="p-md flex flex-col gap-xs">
                  <span className="font-label text-label-sm text-gold-light tabular-nums">
                    {item.year} · {item.place} · {item.evidence ? 'evidência disponível' : 'sem evidência'}
                  </span>
                  <h3 className="font-title text-title-md text-ivory">{item.title}</h3>
                  <p className="font-body text-body-sm text-secondary-text">Realização registrada nesta sessão demonstrativa.</p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-12 gap-lg items-start">
        <article className="xl:col-span-7 rounded-lg bg-deep-navy/85 backdrop-blur-xl border border-ivory/15 p-lg flex flex-col gap-md">
          <h2 className="font-headline text-headline-sm text-ivory">Escolha o Template do Portfólio</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-md">
            {PORTFOLIO_TEMPLATES.map((item) => {
              const selected = item === template;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => selectTemplate(item)}
                  aria-pressed={selected}
                  className={`tap rounded-btn p-md border flex flex-col justify-between gap-sm text-left ${
                    selected ? `${templateStyles[item]} shadow-lg border-2` : 'bg-dark-blue-surface text-ivory border-ivory/10'
                  }`}
                >
                  <div>
                    <div className={`font-title text-title-md ${selected && item === 'Editorial Cultural' ? 'font-editorial text-gold-light' : ''}`}>{item}</div>
                    <p className="font-body text-body-sm text-secondary-text mt-xs">
                      {item === 'Minimalista' ? 'Marfim editorial limpo.' : item === 'Editorial Cultural' ? 'Marinho, ouro e serifas.' : 'Roxo, coral e ouro.'}
                    </p>
                  </div>
                  <span className="font-label text-label-sm uppercase flex items-center gap-xs">
                    {selected ? <Check size={13} aria-hidden="true" /> : null}
                    {selected ? 'Selecionado' : 'Selecionar'}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="pt-sm flex flex-wrap items-center justify-between gap-md border-t border-ivory/10">
            <span className="font-body text-body-sm text-secondary-text">Meta de exportação leve para editais (≤ 10 MB quando possível).</span>
            <button
              type="button"
              onClick={() => notify('Publicação não realizada: esta é uma prévia local e não publica página web.')}
              className="tap px-xl py-sm rounded-pill gold-gradient font-label text-label-lg"
            >
              Publicar Página Web
            </button>
          </div>
        </article>

        <article className="xl:col-span-5 rounded-lg bg-deep-navy/85 backdrop-blur-xl border border-ivory/15 p-lg flex flex-col gap-md">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-sm text-ivory">Meus Canais Oficiais (YouTube)</h2>
            <Video size={20} className="text-coral" aria-hidden="true" />
          </div>
          <div className="rounded-btn bg-dark-blue-surface border border-ivory/10 p-md flex items-center justify-between gap-md">
            <div>
              <div className="font-title text-title-md text-ivory">João Silva Oficial</div>
              <div className="font-mono text-mono-sm text-secondary-text">youtube.com/@joaosilvacultura</div>
            </div>
            <span className="px-sm py-xs rounded-pill bg-mint/15 text-mint font-label text-label-sm">Demonstração</span>
          </div>

          <form onSubmit={videoForm.handleSubmit(onSubmitVideo)} className="flex flex-col gap-sm" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-sm">
              <Field label="Título do vídeo" error={videoForm.formState.errors.title?.message}>
                <input {...videoForm.register('title')} className={inputClass} placeholder="Ex.: Show completo" aria-label="Título do vídeo" />
              </Field>
              <Field label="URL do YouTube" error={videoForm.formState.errors.url?.message} hint="watch, youtu.be, embed, shorts e live">
                <input {...videoForm.register('url')} className={inputClass} placeholder="https://youtu.be/..." aria-label="URL do YouTube" />
              </Field>
            </div>
            <button type="submit" className="tap self-start px-lg py-sm rounded-pill border border-cyan/40 text-cyan font-label text-label-md flex items-center gap-xs">
              <Plus size={14} aria-hidden="true" /> Adicionar vídeo
            </button>
          </form>

          {videos.length > 0 && (
            <div className="flex flex-col gap-sm">
              {videos.map((video) => (
                <div key={video.id} className="rounded-btn bg-dark-blue-surface border border-ivory/10 p-md flex items-center gap-md">
                  <div className="w-24 h-14 rounded-sm overflow-hidden shrink-0 relative">
                    <img src={media.show} alt="" className="w-full h-full object-cover" />
                    <span className="absolute inset-0 bg-midnight/40 flex items-center justify-center font-label text-label-sm text-ivory">▶</span>
                  </div>
                  <div className="min-w-0">
                    <span className="font-label text-label-sm text-cyan">Vídeo adicionado</span>
                    <h3 className="font-title text-body-md text-ivory truncate">{video.title}</h3>
                    <p className="font-mono text-mono-sm text-secondary-text truncate">{video.url}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </article>
      </section>

      {previewOpen && (
        <section className={`rounded-xl border p-lg shadow-xl flex flex-col gap-md ${templateStyles[template]}`} aria-label="Prévia do portfólio">
          <div className="flex flex-wrap items-center justify-between gap-md">
            <div className="flex items-center gap-sm">
              <Layers size={18} aria-hidden="true" />
              <div>
                <div className="font-headline text-headline-sm">João Silva — Portfólio Cultural</div>
                <p className={`font-body text-label-sm ${template === 'Minimalista' ? 'text-midnight/70' : 'text-secondary-text'}`}>
                  Template {template} · prévia local, sem publicação
                </p>
              </div>
            </div>
            <Eye size={18} aria-hidden="true" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-sm">
            {included.map((item) => (
              <div key={item.id} className={`rounded-btn border p-md ${template === 'Minimalista' ? 'border-midnight/15' : 'border-ivory/15'}`}>
                <div className="font-label text-label-sm">{item.year} · {item.place}</div>
                <div className="font-title text-title-md mt-xs">{item.title}</div>
              </div>
            ))}
          </div>
          {videos.length > 0 && (
            <div className="font-body text-body-sm">Vídeos incluídos: {videos.map((video) => video.title).join(', ')}.</div>
          )}
          <ImageIcon size={14} className="opacity-70" aria-hidden="true" />
        </section>
      )}

      <BottomSheet open={sheetOpen} title="Nova realização" onClose={() => setSheetOpen(false)}>
        <form onSubmit={achievementForm.handleSubmit(onSubmitAchievement)} className="space-y-3" noValidate>
          <Field label="Título" error={achievementForm.formState.errors.title?.message}>
            <input {...achievementForm.register('title')} className={inputClass} placeholder="Ex.: Show — Sons da Estrada" aria-label="Título da realização" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Ano" error={achievementForm.formState.errors.year?.message}>
              <input {...achievementForm.register('year')} className={inputClass} inputMode="numeric" aria-label="Ano da realização" />
            </Field>
            <Field label="Local" error={achievementForm.formState.errors.place?.message}>
              <input {...achievementForm.register('place')} className={inputClass} placeholder="Cidade/UF" aria-label="Local da realização" />
            </Field>
          </div>
          <label className="flex items-center gap-sm font-body text-body-sm text-ivory">
            <input type="checkbox" {...achievementForm.register('evidence')} className="accent-gold" />
            Possuo evidências desta realização
          </label>
          <button type="submit" className="tap w-full py-3 rounded-pill gold-gradient text-sm font-semibold">Adicionar realização nesta sessão</button>
        </form>
      </BottomSheet>
    </div>
  );
}
