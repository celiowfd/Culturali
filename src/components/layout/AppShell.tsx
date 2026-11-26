import { Outlet } from 'react-router-dom';
import { Toast } from '@/components/ui/Toast';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { MobileTabBar } from './MobileTabBar';

export function AppShell() {
  return (
    <div className="relative z-10 h-full flex overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 m-3 ml-0">
        <Topbar />
        <main className="flex-1 overflow-y-auto no-scrollbar px-1 pb-28">
          <Outlet />
        </main>
        <MobileTabBar />
      </div>
      <Toast message={null} onDismiss={() => {}} />
    </div>
  );
}
