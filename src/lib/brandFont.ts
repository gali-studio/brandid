import { useEffect, useMemo, type CSSProperties } from "react";
import { loadFont } from "@/lib/fonts";
import { fontStack, registerFontFiles, type TypographyContent } from "@/lib/typography";

type Chapters = { sections: { blocks?: { block_type: string; content?: any }[] }[] }[];

/** La police principale d'une marque : le premier bloc Typographie qui en nomme une. */
export function brandTypography(chapters: Chapters): TypographyContent | null {
  for (const chapter of chapters) {
    for (const section of chapter.sections) {
      const block = section.blocks?.find((b) => b.block_type === "typography" && b.content?.family?.trim());
      if (block) return block.content as TypographyContent;
    }
  }
  return null;
}

/** Style à poser sur le contenu d'un brand book pour qu'il s'écrive dans la police de la marque. */
export function useBrandFont(chapters: Chapters): CSSProperties | undefined {
  const typo = useMemo(() => brandTypography(chapters), [chapters]);
  useEffect(() => {
    if (!typo) return;
    if (typo.files?.length) registerFontFiles(typo.files);
    else loadFont(typo.family ?? "");
  }, [typo]);
  if (!typo) return undefined;
  const stack = fontStack(typo);
  return { fontFamily: stack, "--font-sans": stack, "--font-title": stack } as CSSProperties;
}
