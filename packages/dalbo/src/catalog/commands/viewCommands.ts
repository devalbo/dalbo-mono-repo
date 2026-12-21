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
    line: "each agent the rows name: its messages unseen and owed, and its slices",
    more: [
      "its slices part a stub, the same words on every line, till item 101's view fills it",
      "--agent gives that agent's line alone; no agents yet when the rows name none",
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
] as const;
