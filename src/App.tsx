import { useEffect, useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { FEATURES } from "@/config/features";
import { TrackingScripts } from "@/components/shared/TrackingScripts";
import { AnalyticsTracker } from "@/components/shared/AnalyticsTracker";
import { ToastProvider } from "@/contexts/ToastContext";
import { ModalProvider } from "@/contexts/ModalContext";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import { fromOldSettings } from "@/lib/settings";
import CommandPalette from "@/components/CommandPalette";
import SurfaceSync from "@/components/shared/SurfaceSync";
import AccountRestore from "@/components/shared/AccountRestore";
import ScrollToTop from "@/components/shared/ScrollToTop";
import Index from "./pages/Index";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import BrandViewerPage from "./pages/BrandViewerPage";
import BrandWizardPage from "./pages/BrandWizardPage";
import BrandAssetsPage from "./pages/BrandAssetsPage";
import BrandAnalyticsPage from "./pages/BrandAnalyticsPage";
import WorkspaceAnalyticsPage from "./pages/WorkspaceAnalyticsPage";
import PerformancePage from "./pages/PerformancePage";
import BrandCdnLinksPage from "./pages/BrandCdnLinksPage";
import PublicViewerPage from "./pages/PublicViewerPage";
import ReviewPage from "./pages/ReviewPage";
import SettingsPage from "./pages/SettingsPage";
import NotificationsPage from "./pages/NotificationsPage";
import AdminPage from "./pages/AdminPage";
import LicencePage from "./pages/LicencePage";
import PricingPage from "./pages/PricingPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import AcceptInvitePage from "./pages/AcceptInvitePage";
import FeaturesPage from "./pages/FeaturesPage";
import ChangelogPage from "./pages/ChangelogPage";
import RoadmapPage from "./pages/RoadmapPage";
import DocumentationPage from "./pages/DocumentationPage";
import TemplatesPage from "./pages/TemplatesPage";
import BlogPage from "./pages/BlogPage";
import BlogArticlePage from "./pages/BlogArticlePage";
import HelpPage from "./pages/HelpPage";
import CguPage from "./pages/CguPage";
import PrivacyPage from "./pages/PrivacyPage";
import LegalPage from "./pages/LegalPage";
import CookiesPage from "./pages/CookiesPage";
import NotFound from "./pages/NotFound";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import BrandSettingsPage from "./pages/BrandSettingsPage";
import AppShell from "@/components/layout/AppShell";

/** Pages de gestion : menu latéral et barre d'outils de l'application. */
const Protected = ({ children }: { children: React.ReactNode }) => (
  <ProtectedRoute><AppShell>{children}</AppShell></ProtectedRoute>
);

/** Pages de travail (création, éditeur, assets) : plein écran, avec leur propre en-tête. */
const ProtectedFocus = ({ children }: { children: React.ReactNode }) => (
  <ProtectedRoute>{children}</ProtectedRoute>
);

/** /settings reste valable : les paramètres s'ouvrent désormais par-dessus le tableau de bord. */
const OldSettings = () => <Navigate to={fromOldSettings(useLocation().search)} replace />;

const queryClient = new QueryClient();

const GlobalCmdK = () => {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    const onCustom = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("brandid:open-cmdk", onCustom);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("brandid:open-cmdk", onCustom);
    };
  }, []);
  return <CommandPalette open={open} onClose={() => setOpen(false)} />;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <LanguageProvider>
      <TooltipProvider>
        <ToastProvider>
          <ModalProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <SurfaceSync />
              <AccountRestore />
              <ScrollToTop />
              <TrackingScripts />
              <AnalyticsTracker />
              <GlobalCmdK />
              <Routes>
                {/* Public pages */}
                <Route path="/" element={<Index />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/pricing" element={<PricingPage />} />
                <Route path="/fonctionnalites" element={<FeaturesPage />} />
                <Route path="/changelog" element={<ChangelogPage />} />
                <Route path="/roadmap" element={<RoadmapPage />} />
                <Route path="/documentation" element={<DocumentationPage />} />
                <Route path="/templates" element={<TemplatesPage />} />
                <Route path="/blog" element={<BlogPage />} />
                <Route path="/blog/:slug" element={<BlogArticlePage />} />
                <Route path="/aide" element={<HelpPage />} />
                <Route path="/cgu" element={<CguPage />} />
                <Route path="/confidentialite" element={<PrivacyPage />} />
                <Route path="/mentions-legales" element={<LegalPage />} />
                <Route path="/cookies" element={<CookiesPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />
                <Route path="/accept-invite/:token" element={<AcceptInvitePage />} />
                <Route path="/p/:token" element={<PublicViewerPage />} />
                <Route path="/r/:token" element={<ReviewPage />} />
                {/* Protected pages */}
                <Route path="/dashboard" element={<Protected><DashboardPage /></Protected>} />
                <Route path="/dashboard/analytics" element={FEATURES.analytics ? <Protected><WorkspaceAnalyticsPage /></Protected> : <Navigate to="/dashboard" replace />} />
                <Route path="/dashboard/performance" element={FEATURES.performance ? <Protected><PerformancePage /></Protected> : <Navigate to="/dashboard" replace />} />
                <Route path="/brand/new" element={<ProtectedFocus><BrandWizardPage /></ProtectedFocus>} />
                <Route path="/brand/:slug" element={<ProtectedFocus><BrandViewerPage /></ProtectedFocus>} />
                <Route path="/brand/:slug/licence" element={<ProtectedFocus><LicencePage /></ProtectedFocus>} />
                <Route path="/brand/:slug/assets" element={<ProtectedFocus><BrandAssetsPage /></ProtectedFocus>} />
                <Route path="/brand/:slug/analytics" element={FEATURES.analytics ? <Protected><BrandAnalyticsPage /></Protected> : <Navigate to="/dashboard" replace />} />
                <Route path="/brand/:slug/cdn-links" element={FEATURES.cdnLinks ? <Protected><BrandCdnLinksPage /></Protected> : <Navigate to="/dashboard" replace />} />
                <Route path="/brand/:slug/settings" element={<Protected><BrandSettingsPage /></Protected>} />
                <Route path="/notifications" element={<Protected><NotificationsPage /></Protected>} />
                <Route path="/admin" element={<Protected><AdminPage /></Protected>} />
                <Route path="/settings" element={FEATURES.editorInvites || FEATURES.legacyBilling ? <Protected><SettingsPage /></Protected> : <OldSettings />} />
                <Route path="/account/settings" element={<Navigate to="/settings" replace />} />
                {/* Anciennes adresses */}
                <Route path="/settings/members" element={<Navigate to="/settings" replace />} />
                <Route path="/assets" element={<Navigate to="/dashboard" replace />} />
                <Route path="/privacy" element={<Navigate to="/confidentialite" replace />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </ModalProvider>
        </ToastProvider>
      </TooltipProvider>
    </LanguageProvider>
  </QueryClientProvider>
);

export default App;
