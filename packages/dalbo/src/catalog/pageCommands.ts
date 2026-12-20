/** `pages render`, built (slice-012c, part 8; R1): data the catalog's schema checks at load. */
export const PAGE_COMMANDS = [
  {
    id: "pages render",
    group: "pages",
    word: "render",
    line: "every page rendered again from the rows; --check writes nothing",
    more: [
      "each page the JSON store's rows make, written where it isn't what they'd write, one by hand left",
      "--check names each missing or stale, and exits 1 for any",
    ],
    options: [
      {
        option: "check",
        needed: false,
      },
      {
        option: "author",
        needed: false,
      },
    ],
    reads: ["the repo's JSON store"],
    writes: ["the JSON store's pages"],
    concept: "Fact, and document",
    contract: "pages-render.feature",
  },
] as const;
