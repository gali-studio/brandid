import { describe, expect, it } from "vitest";
import { groupImages } from "@/lib/blocks";

describe("groupImages", () => {
  it("réunit les images qui se suivent et garde l'ordre", () => {
    const blocks = ["image", "image", "text", "image", "dodont", "image", "image"].map((block_type, id) => ({ id, block_type }));
    expect(groupImages(blocks).map((run) => run.map((b) => b.id))).toEqual([[0, 1], [2], [3], [4], [5, 6]]);
  });
});
