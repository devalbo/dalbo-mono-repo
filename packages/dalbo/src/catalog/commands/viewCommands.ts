import { USUAL } from "./longest.ts";

/**
 * The views over the messages (slice-012e, Designs 1 and 3): data the catalog's schema checks at
 * load, each from the guide's entry (Design 7, the catalog first).
 */
export const VIEW_COMMANDS = [
  {
    id: "inbox",
    word: "inbox",
    line: "every agent with a message unseen: its count and its oldest, by agent",
    more: [
      "no agent, so the user's own shell can run it; nothing unseen when there's none",
      "one agent's unseen is poll <agent> --check, or sliks --to <agent> --unseen",
    ],
    options: [
      { option: "unread", needed: true },
      { option: "author", needed: false },
      { option: "relay", needed: false },
    ],
    refuses: ["BOX_NOT_IMPORTED"],
    reads: ["the repo's stores"],
    longest: USUAL,
    concept: "Fact, and document",
    contract: "inbox.feature",
  },
  {
    id: "status",
    word: "status",
    line: "every clanker and whom to poll, as view clankers gives it",
    more: [
      "--agent gives that agent's line alone, whoever it is; no agents yet when there's none to show",
      "the messages each one owes: sliks owed",
    ],
    options: [
      { option: "agent", needed: false },
      { option: "author", needed: false },
      { option: "relay", needed: false },
    ],
    refuses: ["BOX_NOT_IMPORTED"],
    reads: ["the repo's stores"],
    tellsWhatWaits: true,
    longest: USUAL,
    concept: "Fact, and document",
    contract: "status.feature",
  },
  {
    id: "view",
    word: "view",
    line: "the views there are, a line each: its name and the question it answers",
    more: ["a read: it opens no store"],
    options: [
      { option: "author", needed: false },
      { option: "relay", needed: false },
    ],
    longest: USUAL,
    concept: "View",
    contract: "view.feature",
  },
  {
    id: "view roadmap",
    group: "view",
    word: "roadmap",
    line: "the open slices, in an order to read them in: building, planned, no state, the backlog",
    more: [
      "short is what's being built, and what has an owner and isn't in the backlog; full is every open slice, all its columns",
      "plan, the order they'll be built in, isn't built yet: NOT_BUILT says what brings it",
      "a column no row can fill yet says not built, and what brings it is under the table",
    ],
    arguments: [
      {
        id: "flavor",
        word: "FLAVOR",
        kind: "how much of it",
        line: "how much of it is shown: short when it's left out",
        needed: false,
        mark: "safe",
      },
    ],
    options: [
      { option: "owner", needed: false, line: "only those of this owner" },
      {
        option: "state",
        needed: false,
        line: "only those in this state; an ended one needs no --all",
      },
      { option: "all", needed: false },
      { option: "format", needed: false },
      { option: "show-grid", needed: false },
      { option: "author", needed: false },
      { option: "relay", needed: false },
    ],
    refuses: ["NOT_BUILT"],
    reads: ["the repo's stores"],
    longest: USUAL,
    concept: "View",
    contract: "view.feature",
  },
  {
    id: "view conflicts",
    group: "view",
    word: "conflicts",
    line: "which branches being built conflict with main as it is now, and in which files",
    more: [
      "with no slice, every one that's building, the first started first",
      "it exits 0 with conflicts or without: they're the answer; one that couldn't be tried says why",
      "two branches that conflict with each other aren't found: that shows once the first has landed",
    ],
    arguments: [
      {
        id: "slice",
        word: "SLICE",
        kind: "a slice's id",
        line: "try this slice's branch, whatever its state, and no other but those named",
        needed: false,
        mark: "safe",
        many: true,
      },
    ],
    options: [
      { option: "author", needed: false },
      { option: "relay", needed: false },
    ],
    refuses: ["SLICE_NOT_FOUND"],
    reads: ["the repo's stores", "git: main, each branch's head, and how they'd merge"],
    longest: USUAL,
    concept: "View",
    contract: "view-conflicts.feature",
  },
  {
    id: "view questions",
    group: "view",
    word: "questions",
    line: "what's asked of a person or a clanker and not answered yet, the oldest first",
    more: [
      "read from backlogs/for-<agent>/from-<asker>.md, under the JSON store's root",
      "an ask named is printed whole, open or closed; what one holds up is cut short in the table",
      "one with no Kind, Asked or Blocks line is listed under the rest, with what it lacks",
    ],
    arguments: [
      {
        id: "ask",
        word: "ASK",
        kind: "an ask",
        line: "one ask, by its asker and number, printed whole",
        needed: false,
        mark: "safe",
      },
    ],
    options: [
      { option: "for", needed: false },
      { option: "author", needed: false },
      { option: "relay", needed: false },
    ],
    refuses: ["ASK_NOT_FOUND", "JSON_STORE_REQUIRED"],
    reads: ["the asks' files, under the JSON store's root"],
    longest: USUAL,
    concept: "View",
    contract: "view-questions.feature",
  },
] as const;
