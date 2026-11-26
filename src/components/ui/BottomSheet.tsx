import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';

interface BottomSheetProps {
  open: boolean;
  title: string;
  children: ReactNode;
  onClose: () => void;
}

export function BottomSheet({ open, title, children, onClose }: BottomSheetProps) {
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  // Mantém o painel animado fora da árvore de acessibilidade e do foco quando fechado.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      dialog.removeAttribute('inert');
      dialog.removeAttribute('aria-hidden');
    } else {
      dialog.setAttribute('inert', '');
      dialog.setAttribute('aria-hidden', 'true');
    }
  }, [open]);

  return (
    <>
      <div
        className={`fixed inset-0 z-50 bg-black/50 transition-opacity duration-200 ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal={open}
        aria-label={title}
        className={`fixed bottom-0 left-0 right-0 z-50 glass-strong rounded-modal pb-safe transition-transform duration-300 ${
          open ? 'translate-y-0' : 'translate-y-full'
        }`}
        style={{ borderBottomLeftRadius: 0, borderBottomRightRadius: 0 }}
      >
        <div className="w-10 h-1.5 rounded-full bg-white/30 mx-auto mt-3 mb-4" aria-hidden="true" />
        <div className="px-5 pb-5">
          <h2 className="font-bold text-lg mb-4">{title}</h2>
          {children}
          <button type="button" className="tap w-full py-3 rounded-pill glass font-semibold text-sm mt-3" onClick={onClose}>
            Fechar
          </button>
        </div>
      </div>
    </>
  );
}
