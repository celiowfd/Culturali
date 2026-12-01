import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { DemoAuthProvider, RequireAdminMaster, RequireDemoSession } from '@/app/demo-auth';
import { WorkspaceProvider } from '@/app/providers';
import { AppShell } from '@/components/layout/AppShell';
import { DemoLoginPage } from '@/modules/auth/DemoLoginPage';
import { JornadaPage } from '@/modules/dashboard/JornadaPage';
import { DashboardPage } from '@/modules/dashboard/DashboardPage';
import { AgendaPage } from '@/modules/agenda/AgendaPage';
import { RadarPage } from '@/modules/radar/RadarPage';
import { ApplicationsPage } from '@/modules/applications/ApplicationsPage';
import { PortfolioPage } from '@/modules/portfolio/PortfolioPage';
import { DropdownNavigationLabPage } from '@/modules/lab/DropdownNavigationLabPage';
import { DockTabsLabPage } from '@/modules/lab/DockTabsLabPage';
import { CmsAdminPage } from '@/modules/cms/CmsAdminPage';
import { VisualEditorPage } from '@/modules/studio/VisualEditorPage';
import { AuditPage } from '@/modules/security/AuditPage';
import { VaultPage } from '@/modules/security/VaultPage';
import { PublicShell } from '@/modules/public/PublicShell';
import { PublicHomePage } from '@/modules/public/PublicHomePage';
import { PublicAgendaPage } from '@/modules/public/PublicAgendaPage';
import { PublicAgentsPage } from '@/modules/public/PublicAgentsPage';
import { PublicSearchPage } from '@/modules/public/PublicSearchPage';
import { PublicSignupPage } from '@/modules/public/PublicSignupPage';
import {
  PublicBlogPage,
  PublicContactPage,
  PublicInstitutionalPage,
  PublicListingPage,
} from '@/modules/public/PublicExtraPages';

export function App() {
  return (
    <DemoAuthProvider>
      <WorkspaceProvider>
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <Routes>
            <Route path="/" element={<PublicShell />}>
              <Route index element={<PublicHomePage />} />
              <Route path="sobre" element={<PublicInstitutionalPage kind="sobre" />} />
              <Route path="como-funciona" element={<PublicInstitutionalPage kind="como-funciona" />} />
              <Route path="agentes" element={<PublicAgentsPage />} />
              <Route path="projetos" element={<PublicListingPage kind="projetos" />} />
              <Route path="territorios" element={<PublicListingPage kind="territorios" />} />
              <Route path="guia" element={<PublicInstitutionalPage kind="guia" />} />
              <Route path="agenda" element={<PublicAgendaPage />} />
              <Route path="oportunidades" element={<PublicListingPage kind="oportunidades" />} />
              <Route path="busca" element={<PublicSearchPage />} />
              <Route path="blog" element={<PublicBlogPage />} />
              <Route path="contato" element={<PublicContactPage />} />
              <Route path="login" element={<DemoLoginPage />} />
              <Route path="cadastro" element={<PublicSignupPage />} />
              <Route path="privacidade" element={<PublicInstitutionalPage kind="privacidade" />} />
              <Route path="termos" element={<PublicInstitutionalPage kind="termos" />} />
              <Route path="lgpd" element={<PublicInstitutionalPage kind="lgpd" />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
            <Route
              path="/app"
              element={
                <RequireDemoSession>
                  <AppShell />
                </RequireDemoSession>
              }
            >
              <Route index element={<DashboardPage />} />
              <Route path="jornada" element={<JornadaPage />} />
              <Route path="agenda" element={<AgendaPage />} />
              <Route path="radar" element={<RadarPage />} />
              <Route path="inscricoes" element={<ApplicationsPage />} />
              <Route path="portfolio" element={<PortfolioPage />} />
              <Route path="admin/cms" element={<CmsAdminPage />} />
              <Route
                path="admin/auditoria"
                element={
                  <RequireAdminMaster>
                    <AuditPage />
                  </RequireAdminMaster>
                }
              />
              <Route
                path="admin/cofre"
                element={
                  <RequireAdminMaster>
                    <VaultPage />
                  </RequireAdminMaster>
                }
              />
              <Route path="studio" element={<VisualEditorPage />} />
              <Route path="lab/dropdown-navigation" element={<DropdownNavigationLabPage />} />
              <Route path="lab/dock-tabs" element={<DockTabsLabPage />} />
              <Route path="*" element={<Navigate to="/app" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </WorkspaceProvider>
    </DemoAuthProvider>
  );
}
