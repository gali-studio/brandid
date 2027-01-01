/** Ce qu'il reste à remplir : les sections dont le client ne verrait rien. */
import { isBlockEmpty } from "@/lib/blocks";
import { chapterNumber } from "@/lib/brandFiles";

interface ChapterLike {
  id: string;
  title: string;
  sections: { id: string; title: string; content_json?: any }[];
}

export interface MissingChapter {
  id: string;
  number: string;
  title: string;
  sections: { id: string; title: string }[];
}

/** Même règle que la page publiée : un exemple non repris ne compte pas. */
export function missingSections(
  chapters: ChapterLike[],
  blocks: { section_id: string; block_type: string; content: any }[],
): MissingChapter[] {
  return chapters
    .map((chapter, index) => ({
      id: chapter.id,
      number: chapterNumber(index),
      title: chapter.title,
      sections: chapter.sections
        .filter((s) => {
          const own = blocks.filter((b) => b.section_id === s.id);
          if (own.length) return own.every(isBlockEmpty);
          return !(s.content_json?.text || s.content_json?.colors?.length);
        })
        .map((s) => ({ id: s.id, title: s.title })),
    }))
    .filter((chapter) => chapter.sections.length > 0);
}
