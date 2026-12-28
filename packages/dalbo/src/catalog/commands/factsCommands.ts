import { TILL_ANSWERED, USUAL, WHOLE_STORE } from "./longest.ts";

/** The `facts` commands, and `init`, built (slice-016a, R12): data the catalog's schema checks at load. */
export const FACTS_COMMANDS = [
  {
    id: "facts copy",
    group: "facts",
    word: "copy",
    line: "each fact one store lacks and another holds, copied",
    options: [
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
    longest: WHOLE_STORE,
    concept: "Store",
    contract: "facts-copy.feature",
  },
  {
    id: "facts migrate",
    group: "facts",
    word: "migrate",
    line: "a store brought to this dalbo: in place, or rebuilt from a review",
    more: [
      "its first run reads every store and writes a review beside them; --reviewed runs it",
      "DALBO_STORE names the store it brings, one a run",
    ],
    options: [
      {
        option: "author",
        needed: false,
      },
      {
        option: "reviewed",
        needed: false,
      },
    ],
    reads: ["the repo's stores"],
    writes: ["the repo's stores"],
    longest: WHOLE_STORE,
    concept: "Store",
    contract: "facts-migrate.feature",
  },
  {
    id: "facts export",
    group: "facts",
    word: "export",
    line: "every fact, a CSV a kind, and a manifest, in one zip",
    arguments: [
      {
        id: "zip",
        word: "ZIP",
        kind: "a zip file",
        line: "the zip to write",
        needed: true,
        mark: "safe",
      },
    ],
    options: [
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
    longest: USUAL,
    concept: "Store",
    contract: "facts-export.feature",
  },
  {
    id: "facts import",
    group: "facts",
    word: "import",
    line: "a new store built from an export, checked",
    more: [
      "DALBO_STORE names the store it builds, as init's: the pair, unless it names one",
      "a JSON store, jsonl-fs or the trio's, is built in its root's store/, as --root gives it",
    ],
    arguments: [
      {
        id: "zip",
        word: "ZIP",
        kind: "a zip file",
        line: "the export to read",
        needed: true,
        mark: "safe",
      },
    ],
    options: [
      {
        option: "root",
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
    writes: ["the repo's stores"],
    longest: WHOLE_STORE,
    concept: "Store",
    contract: "facts-import.feature",
  },
  {
    id: "init",
    word: "init",
    line: "a repo's store set up, its config written",
    options: [
      {
        option: "store",
        needed: false,
      },
      {
        option: "root",
        needed: false,
      },
      {
        option: "author",
        needed: false,
      },
    ],
    writes: ["the repo's stores"],
    longest: TILL_ANSWERED,
    concept: "Store",
    contract: "init.feature",
  },
] as const;
