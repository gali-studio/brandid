import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";
import { applySurface } from "@/lib/surface";

const SurfaceSync = () => {
  const { pathname } = useLocation();
  useLayoutEffect(() => { applySurface(pathname); }, [pathname]);
  return null;
};

export default SurfaceSync;
