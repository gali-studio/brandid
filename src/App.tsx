import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ToastProvider } from "@/contexts/ToastContext";
import { ModalProvider } from "@/contexts/ModalContext";
import Index from "./pages/Index";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import BrandViewerPage from "./pages/BrandViewerPage";
import BrandWizardPage from "./pages/BrandWizardPage";
import BrandAssetsPage from "./pages/BrandAssetsPage";
import BrandAnalyticsPage from "./pages/BrandAnalyticsPage";
import BrandCdnLinksPage from "./pages/BrandCdnLinksPage";
import PublicViewerPage from "./pages/PublicViewerPage";
import SettingsPage from "./pages/SettingsPage";
import NotFound from "./pages/NotFound";
import ProtectedRoute from "./components/auth/ProtectedRoute";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <ToastProvider>
        <ModalProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/brand/new" element={<BrandWizardPage />} />
              <Route path="/brand/:slug" element={<BrandViewerPage />} />
              <Route path="/brand/:slug/assets" element={<BrandAssetsPage />} />
              <Route path="/brand/:slug/analytics" element={<BrandAnalyticsPage />} />
              <Route path="/brand/:slug/cdn-links" element={<BrandCdnLinksPage />} />
              <Route path="/p/:token" element={<PublicViewerPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </ModalProvider>
      </ToastProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
