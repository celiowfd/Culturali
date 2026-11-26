import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { JornadaPage } from '@/modules/dashboard/JornadaPage';
import { DashboardPage } from '@/modules/dashboard/DashboardPage';
import { AgendaPage } from '@/modules/agenda/AgendaPage';
import { RadarPage } from '@/modules/radar/RadarPage';
import { ApplicationsPage } from '@/modules/applications/ApplicationsPage';
import { PortfolioPage } from '@/modules/portfolio/PortfolioPage';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/jornada" element={<JornadaPage />} />
          <Route path="/" element={<DashboardPage />} />
          <Route path="/agenda" element={<AgendaPage />} />
          <Route path="/radar" element={<RadarPage />} />
          <Route path="/inscricoes" element={<ApplicationsPage />} />
          <Route path="/portfolio" element={<PortfolioPage />} />
          <Route path="*" element={<Navigate to="/jornada" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
