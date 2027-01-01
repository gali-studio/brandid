import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { execSync } from "child_process";
import { readFileSync } from "fs";
import { componentTagger } from "lovable-tagger";

/** Version : « majeur.mineur » de package.json, puis le nombre de commits ; à défaut d'historique, la date. */
function appVersion() {
  const [major, minor] = JSON.parse(readFileSync("./package.json", "utf8")).version.split(".");
  try {
    const git = (args: string) => execSync(`git ${args}`, { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
    if (git("rev-parse --is-shallow-repository") === "false") return `${major}.${minor}.${git("rev-list --count HEAD")}`;
  } catch { /* pas de dépôt git */ }
  return `${major}.${minor}.${new Date().toISOString().slice(0, 10).replace(/-/g, "")}`;
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  define: { __APP_VERSION__: JSON.stringify(appVersion()) },
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
