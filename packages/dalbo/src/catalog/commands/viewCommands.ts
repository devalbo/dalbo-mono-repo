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
    concept: "View",
    contract: "view.feature",
  },
  {
    id: "view clankers",
    group: "view",
    word: "clankers",
    line: "every clanker and whom to poll, whoever most needs it first",
    more: [
      "those with a message unread first, the longest since a poll before the rest",
      "a clanker is shown for 7 days after its last command, or the last message it hasn't read",
      "a hook's poll --check counts as neither a poll nor doing something",
    ],
    options: [
      { option: "author", needed: false },
      { option: "relay", needed: false },
    ],
    refuses: ["BOX_NOT_IMPORTED"],
    reads: ["the repo's stores", "the runs not in them yet"],
    concept: "View",
    contract: "view-clankers.feature",
  },
] as const;
