import { CHECKPOINT, EVERY_PAGE, USUAL } from "./longest.ts";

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
    longest: EVERY_PAGE,
    concept: "Fact, and document",
    contract: "pages-render.feature",
  },
  {
    id: "records checkpoint",
    group: "records",
    word: "checkpoint",
    line: "the store committed whole, with other dalbos held off",
    more: ["its logs, its pages and by-hand.md always; each document by its path"],
    arguments: [
      {
        id: "path",
        word: "PATH",
        kind: "a path",
        line: "a file or folder to commit with it, from the top of the records' repo",
        needed: false,
        mark: "safe",
        many: true,
      },
    ],
    options: [
      {
        option: "subject",
        needed: true,
      },
      {
        option: "author",
        needed: false,
      },
    ],
    reads: ["the repo's JSON store"],
    writes: ["the JSON store's pages", "one commit on records"],
    refuses: [
      "JSON_STORE_REQUIRED",
      "NOT_ON_RECORDS",
      "CHECKPOINT_MERGING",
      "CHECKPOINT_STAGED",
      "PATH_NOT_CHANGED",
      "STORE_LOCKED",
      "GIT_BUSY",
      "CHECKPOINT_NOTHING",
      "CHECKPOINT_CHANGED",
      "COMMIT_REFUSED",
    ],
    longest: CHECKPOINT,
    concept: "Fact, and document",
    contract: "records-checkpoint.feature",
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
    longest: USUAL,
    concept: "Fact, and document",
    contract: "label.feature",
  },
] as const;
