import { useEffect, useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import AppSidebar from "./AppSidebar";
import AppTopbar from "./AppTopbar";

interface AppShellProps {
  children: ReactNode;
}

const AppShell = ({ children }: AppShellProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  // Close drawer on navigation (mobile)
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  return (
    <div className="flex h-screen bg-[#EDEDEC] overflow-hidden">
      {/* Desktop sidebar */}
      <div className="hidden md:flex h-full">
        <AppSidebar />
      </div>

      {/* Mobile drawer overlay */}
      {sidebarOpen && (
        <div
          className="md:hidden fixed inset-0 bg-[#1A1A18]/40 backdrop-blur-sm z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Mobile sidebar drawer */}
      <div
        className={`md:hidden fixed top-0 left-0 h-full w-72 z-50 transform transition-transform duration-250 ease-out ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <AppSidebar />
      </div>

      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <AppTopbar onOpenSidebar={() => setSidebarOpen(true)} />
        <main
          key={location.pathname}
          className="flex-1 overflow-y-auto p-4 md:p-6 page-enter"
        >
          {children}
        </main>
      </div>
    </div>
  );
};

export default AppShell;
