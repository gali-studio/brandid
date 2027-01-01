import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";
import { applySurface } from "@/lib/surface";
import { applyTheme } from "@/lib/theme";

const SurfaceSync = () => {
  const { pathname } = useLocation();
  useLayoutEffect(() => { applySurface(pathname); applyTheme(pathname); }, [pathname]);
  return null;
};

export default SurfaceSync;
