/**
 * `pages render` (slice-012c, part 8; R1) and `label` (part 9; R10), built: data the catalog's schema
 * checks at load. `label` is here, beside the pages its write renders, as the catalog's folder is full.
 */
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
  {
    id: "label",
    word: "label",
    line: "one more thing a message is, from the repo's list",
    more: [
      "a message only, by its writer and number, as cl-vk7/181: any other reference waits on item 27",
      "--reason as the label takes one: declined needs it, questioned may have it, accepted takes none",
    ],
    arguments: [
      {
        id: "slik",
        word: "SLIK",
        kind: "a message's reference",
        line: "the message, its writer and number",
        needed: true,
        mark: "safe",
      },
      {
        id: "label",
        word: "LABEL",
        kind: "a label",
        line: "the label, from the repo's list",
        needed: true,
        mark: "safe",
      },
    ],
    options: [
      {
        option: "reason",
        needed: false,
      },
      {
        option: "author",
        needed: false,
      },
      {
        option: "relay",
        needed: false,
      },
    ],
    reads: ["the repo's stores"],
    writes: ["the repo's stores"],
    concept: "Fact, and document",
    contract: "label.feature",
  },
] as const;
