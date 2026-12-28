import { useEffect, useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import AppSidebar from "./AppSidebar";
import AppTopbar from "./AppTopbar";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";

const AppShell = ({ children }: { children: ReactNode }) => {
  const isMobile = useIsMobile();
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname, search } = useLocation();

  useEffect(() => setMenuOpen(false), [pathname, search]);

  return (
    <div className="flex h-[100dvh] overflow-hidden bg-page">
      <div className="hidden w-60 shrink-0 border-r border-line md:block">
        <AppSidebar />
      </div>

      {isMobile && (
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetContent side="left" className="w-[85vw] max-w-xs border-line p-0">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <SheetDescription className="sr-only">Marques, paramètres et compte</SheetDescription>
            <AppSidebar />
          </SheetContent>
        </Sheet>
      )}

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <AppTopbar onMenuClick={() => setMenuOpen(true)} />
        <main key={pathname} className="page-enter relative flex-1 overflow-y-auto p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AppShell;
