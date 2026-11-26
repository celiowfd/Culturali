import { Outlet, useLocation } from 'react-router-dom';
import { useWorkspace } from '@/app/providers';
import { Toast } from '@/components/ui/Toast';
import { ContextPanel } from './ContextPanel';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { MobileTabBar } from './MobileTabBar';

const panelTips: Record<string, string> = {
  '/': 'Um edital ilustrativo de circulação musical está no radar. Quer analisar a aderência do seu último show?',
  '/inscricoes': 'Falta apenas a planilha orçamentária para concluir sua inscrição no edital ilustrativo PNAB 2026.',
};

export function AppShell() {
  const { toast, dismissToast } = useWorkspace();
  const { pathname } = useLocation();
  const tip = panelTips[pathname];

  return (
    <div className="relative z-10 h-full flex overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 m-3 ml-0 xl:mr-0">
        <Topbar />
        <main className="flex-1 overflow-y-auto no-scrollbar px-1 pb-28 xl:pb-6">
          <Outlet />
        </main>
        <MobileTabBar />
      </div>
      {tip ? <ContextPanel tip={tip} /> : null}
      <Toast message={toast} onDismiss={dismissToast} />
    </div>
  );
}
