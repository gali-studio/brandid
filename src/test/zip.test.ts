import { describe, expect, it } from "vitest";
import { buildZip, crc32, uniqueEntryName } from "@/lib/zip";

const enc = new TextEncoder();

describe("zip", () => {
  it("calcule le CRC32 de référence", () => {
    expect(crc32(enc.encode("123456789"))).toBe(0xcbf43926);
  });

  it("produit une archive avec signatures et nombre d'entrées corrects", () => {
    const zip = buildZip([
      { name: "logo.svg", data: enc.encode("<svg/>") },
      { name: "palette.txt", data: enc.encode("#FF6600") },
    ]);
    const view = new DataView(zip.buffer);
    expect(view.getUint32(0, true)).toBe(0x04034b50);
    const end = zip.length - 22;
    expect(view.getUint32(end, true)).toBe(0x06054b50);
    expect(view.getUint16(end + 10, true)).toBe(2);
  });

  it("rend les noms uniques et sûrs", () => {
    const used = new Set<string>();
    expect(uniqueEntryName("logo.png", used)).toBe("logo.png");
    expect(uniqueEntryName("logo.png", used)).toBe("logo (2).png");
    expect(uniqueEntryName("../a/b.png", used)).toBe("-a-b.png");
  });
});
