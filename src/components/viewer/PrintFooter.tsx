import { useEffect, useMemo, useState } from "react";
import { flushSync } from "react-dom";
import { footerText, versionCode } from "@/lib/printFooter";

type Chapters = Parameters<typeof versionCode>[0];

/** Invisible à l'écran, répété en bas de chaque page imprimée. */
const PrintFooter = ({ title, chapters }: { title: string; chapters: Chapters }) => {
  const [at, setAt] = useState(() => new Date());
  useEffect(() => {
    const stamp = () => flushSync(() => setAt(new Date()));
    window.addEventListener("beforeprint", stamp);
    return () => window.removeEventListener("beforeprint", stamp);
  }, []);
  const version = useMemo(() => versionCode(chapters), [chapters]);
  const { left, right } = footerText(title, version, at);
  return (
    <p className="print-footer">
      <span>{left}</span>
      <span>{right}</span>
    </p>
  );
};

export default PrintFooter;
