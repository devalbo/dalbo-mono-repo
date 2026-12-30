import { type ShownWords, shownWords } from "dalbo-brands";
import { JSONL_FS } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { storesSaid } from "#src/facts/storesSaid.ts";

describe("stores as a sentence names them", () => {
  it.each<readonly [Parameters<typeof storesSaid>[0], ShownWords]>([
    [["sqlite"], shownWords("sqlite")],
    [["sqlite", "evolu"], shownWords("sqlite and evolu")],
    [["sqlite", "evolu", JSONL_FS], shownWords("sqlite, evolu and jsonl-fs")],
  ])("says %j as %s", (stores, words) => {
    // Act, Assert
    expect(storesSaid(stores)).toBe(words);
  });
});
