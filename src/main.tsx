import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "@fontsource-variable/onest/wght.css";
import "@fontsource-variable/albert-sans/wght.css";
import "@fontsource-variable/funnel-sans/wght.css";
import "@fontsource-variable/google-sans-flex/wght.css";
import "@fontsource-variable/outfit/wght.css";
import "@fontsource-variable/figtree/wght.css";
import "./index.css";
import { applySurface } from "@/lib/surface";
import { applyTheme } from "@/lib/theme";

// Avant le premier rendu, pour ne pas changer de police sous les yeux du visiteur.
applySurface(window.location.pathname);
applyTheme();

createRoot(document.getElementById("root")!).render(<App />);
