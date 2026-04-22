import type { ReactNode } from "react";
import AppSidebar from "./AppSidebar";
import AppTopbar from "./AppTopbar";

interface AppShellProps {
  children: ReactNode;
}

const AppShell = ({ children }: AppShellProps) => {
  return (
    <div className="flex h-screen bg-[#EDEDEC] overflow-hidden">
      <AppSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <AppTopbar />
        <main key={typeof window !== "undefined" ? window.location.pathname : "main"} className="flex-1 overflow-y-auto p-6 page-enter">{children}</main>
      </div>
    </div>
  );
};

export default AppShell;
