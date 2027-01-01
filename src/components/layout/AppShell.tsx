import { useEffect, useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import AppSidebar from "./AppSidebar";
import AppTopbar from "./AppTopbar";
import SettingsDialog from "@/components/account/SettingsDialog";
import { TOUR_EVENT } from "@/lib/tours";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";

const AppShell = ({ children }: { children: ReactNode }) => {
  const isMobile = useIsMobile();
  const [menuOpen, setMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem("brandid_menu") === "reduit");
  const toggleMenu = () => {
    localStorage.setItem("brandid_menu", collapsed ? "ouvert" : "reduit");
    setCollapsed(!collapsed);
  };
  const { pathname, search } = useLocation();

  useEffect(() => { setMenuOpen(false); }, [pathname, search]);
  useEffect(() => {
    // La visite et la recherche se lancent aussi depuis le tiroir : il s'efface.
    const close = () => setMenuOpen(false);
    window.addEventListener(TOUR_EVENT, close);
    window.addEventListener("brandid:open-cmdk", close);
    return () => { window.removeEventListener(TOUR_EVENT, close); window.removeEventListener("brandid:open-cmdk", close); };
  }, []);

  return (
    <div className="flex h-[100dvh] overflow-hidden bg-page">
      <div className={`hidden shrink-0 border-r border-line md:block ${collapsed ? "w-16" : "w-60"}`}>
        <AppSidebar collapsed={collapsed} onToggle={toggleMenu} />
      </div>

      {isMobile && (
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetContent side="left" className="w-[85vw] max-w-xs border-line p-0">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <SheetDescription className="sr-only">Marques, recherche et compte</SheetDescription>
            <AppSidebar />
          </SheetContent>
        </Sheet>
      )}

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <AppTopbar onMenuClick={() => setMenuOpen(true)} />
        <main key={pathname} className="page-enter relative flex-1 overflow-y-auto p-4 md:p-8">
          {children}
        </main>
      </div>
      <SettingsDialog />
    </div>
  );
};

export default AppShell;
