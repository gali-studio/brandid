import { useEffect, useMemo, useState } from "react";
import { flushSync } from "react-dom";
import { footerText, versionCode } from "@/lib/printFooter";

type Chapters = Parameters<typeof versionCode>[0];

/** Invisible à l'écran, répété en bas de chaque page imprimée. */
const PrintFooter = ({ title, chapters, by }: { title: string; chapters: Chapters; by?: string | null }) => {
  const [at, setAt] = useState(() => new Date());
  useEffect(() => {
    const stamp = () => flushSync(() => setAt(new Date()));
    window.addEventListener("beforeprint", stamp);
    return () => window.removeEventListener("beforeprint", stamp);
  }, []);
  const version = useMemo(() => versionCode(chapters), [chapters]);
  return <p className="print-footer">{footerText(title, version, by, at)}</p>;
};

export default PrintFooter;
