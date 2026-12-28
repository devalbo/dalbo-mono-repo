import type { CatalogInput } from "#src/catalog/schema.ts";

/** How long a command may take, which every entry says (slice-033d). */
export const LONGEST: CatalogInput["commands"][number]["longest"] = {
  is: "ms",
  ownMs: 9000,
  holdMs: 2000,
  why: "x",
};

/** A small catalog, valid: two options, one group, a command in it and one alone. */
export const valid = (): CatalogInput => ({
  everyCommand: ["author"],
  options: [
    { id: "author", word: "--author", kind: "an agent", line: "who runs it", mark: "safe" },
    {
      id: "relay",
      word: "--relay",
      kind: "a relay address",
      line: "the relay",
      mark: "withheld",
      secret: "a relay address",
    },
  ],
  groups: [{ id: "slice", word: "slice", line: "one slice" }],
  commands: [
    {
      id: "slice start",
      group: "slice",
      word: "start",
      line: "a slice's branch and plan",
      arguments: [
        {
          id: "slice",
          word: "SLICE",
          kind: "a slice's id",
          line: "the slice",
          needed: true,
          mark: "safe",
        },
      ],
      options: [{ option: "relay", needed: false }],
      refuses: ["SLICE_NOT_FOUND"],
      longest: LONGEST,
      concept: "Slices",
      contract: "slice-start.feature",
    },
    {
      id: "slices",
      word: "slices",
      line: "every slice",
      longest: LONGEST,
      concept: "Slices",
      contract: "slices.feature",
    },
  ],
});
