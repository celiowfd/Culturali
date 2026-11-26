import { useEffect } from 'react';
import { CheckCircle2 } from 'lucide-react';

interface ToastProps {
  message: string | null;
  onDismiss: () => void;
}

export function Toast({ message, onDismiss }: ToastProps) {
  useEffect(() => {
    if (!message) return;
    const id = window.setTimeout(onDismiss, 3000);
    return () => window.clearTimeout(id);
  }, [message, onDismiss]);

  if (!message) return null;

  return (
    <div role="status" aria-live="polite" className="glass-strong rounded-card px-4 py-3 flex items-center gap-3 fixed top-4 right-4 z-[60] max-w-sm">
      <CheckCircle2 size={18} style={{ color: '#38DEB2' }} aria-hidden="true" />
      <span className="text-sm">{message}</span>
    </div>
  );
}
