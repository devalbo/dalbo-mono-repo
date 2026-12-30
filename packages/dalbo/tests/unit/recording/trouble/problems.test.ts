import type { shownWordsSchema } from "dalbo-brands";
import type { z } from "zod";
import { describe, expect, it } from "vitest";
import { type FaultFound, storesAtFault } from "#src/recording/trouble/problems.ts";

/** Which stores a difference is put down to (slice-033d, Design 3). */

type Said = z.input<typeof shownWordsSchema>;
type Stores = FaultFound["stores"];

describe("the stores a difference is put down to", () => {
  const TRIO: Stores = ["sqlite", "evolu", "jsonl-fs"];
  it.each<[what: Said, odd: Stores, compared: Stores, found: Stores]>([
    ["the one the rest agree without", ["jsonl-fs"], TRIO, ["jsonl-fs"]],
    ["all, where two are without it", ["jsonl-fs", "evolu"], TRIO, TRIO],
    ["both of a pair, as neither can be told", ["evolu"], ["sqlite", "evolu"], ["sqlite", "evolu"]],
  ])("are %s", (_what, odd, compared, found) => {
    // Act
    const stores = storesAtFault(new Set(odd), compared);

    // Assert
    expect(stores).toStrictEqual(found);
  });
});
