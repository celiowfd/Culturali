import { Lightbulb, Sparkles } from 'lucide-react';
import { useWorkspace } from '@/app/providers';
import { media } from '@/lib/media';

interface ContextPanelProps {
  tip: string;
}

const helps = ['Analisar um edital', 'Organizar sua agenda', 'Estruturar um projeto', 'Melhorar seu portfólio', 'Encontrar oportunidades'];

export function ContextPanel({ tip }: ContextPanelProps) {
  const { notify } = useWorkspace();

  return (
    <aside className="hidden xl:flex w-60 shrink-0 glass-strong flex-col justify-between gap-md p-md" aria-label="Assistente Chiquitinho">
      <div className="flex flex-col gap-md">
        <div className="rounded-xl bg-gradient-to-b from-violet/25 via-dark-blue-surface to-deep-navy border border-violet/40 p-md text-center flex flex-col items-center gap-sm shadow-xl">
          <img src={media.chiquitinho} alt="Chiquitinho, agente cultural inteligente" className="w-28 h-28 rounded-xl object-cover border border-cyan/45 shadow-lg" />
          <div>
            <h2 className="font-headline text-headline-sm text-ivory">Chiquitinho</h2>
            <p className="font-body text-label-sm text-secondary-text">Seu agente cultural inteligente</p>
          </div>
        </div>

        <div className="rounded-lg bg-dark-blue-surface/85 border border-ivory/10 p-md flex flex-col gap-xs">
          <p className="font-label text-label-md text-ivory">Olá, João! Posso ajudar:</p>
          <ul className="flex flex-col gap-xs font-body text-label-sm text-ivory/90">
            {helps.map((item) => (
              <li key={item} className="flex items-center gap-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <button
          type="button"
          onClick={() => notify('Chiquitinho está em modo demonstrativo — sem IA real.')}
          className="w-full inline-flex items-center justify-center gap-sm px-md py-sm rounded-pill cyan-gradient font-label text-label-md shadow-lg tap"
        >
          <Sparkles size={16} aria-hidden="true" />
          Falar com Chiquitinho
        </button>

        <div className="rounded-lg bg-dark-blue-surface/85 border border-gold/30 p-md flex flex-col gap-xs">
          <div className="flex items-center gap-sm">
            <Lightbulb size={16} className="text-gold-light shrink-0" aria-hidden="true" />
            <span className="font-label text-label-md text-gold-light">Dica do dia</span>
          </div>
          <p className="font-body text-label-sm text-secondary-text text-pretty">{tip}</p>
        </div>
      </div>

      <div className="h-1 w-full rounded-full bg-gradient-to-r from-cyan/50 via-violet/50 to-gold/50" />
    </aside>
  );
}
