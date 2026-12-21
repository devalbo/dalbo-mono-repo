/**
 * The message commands (slice-012d), built a part at a time: data the catalog's schema checks at
 * load, each from the guide's entry (Design 11, the catalog first).
 */
export const SLIKS_COMMANDS = [
  {
    id: "sliks tx",
    group: "sliks",
    word: "tx",
    line: "a message sent: numbered, its rows all or none, its page",
    more: [
      "to one agent, direct, and a request unless it answers one (--re) or is --for-the-record",
      "to several, a group, never a request; --asks makes it a direct request to each, one message apiece",
      "to nobody, a note; with --about and --label, a nit, smell, wish or finding said in full",
      "--asks with --for-the-record is a usage error",
    ],
    arguments: [
      {
        id: "text",
        word: "TEXT",
        kind: "text",
        line: "the message, its first line its summary; or --file",
        needed: false,
        mark: "safe",
      },
    ],
    options: [
      { option: "file", needed: false },
      { option: "to", needed: true },
      { option: "re", needed: false },
      { option: "supersedes", needed: false },
      { option: "about", needed: false },
      { option: "label", needed: false },
      { option: "for-the-record", needed: false },
      { option: "asks", needed: false },
      { option: "author", needed: false },
      { option: "relay", needed: false },
    ],
    refuses: [
      "TEXT_REQUIRED",
      "TEXT_TOO_LONG",
      "TX_TO_SELF",
      "ASKS_NOBODY",
      "SLIK_NOT_FOUND",
      "SLIK_NOT_YOURS",
      "SLICE_NOT_FOUND",
      "REFERENCE_NOT_YET",
      "BOX_NOT_IMPORTED",
      "LABEL_UNKNOWN",
      "LABEL_NOT_AT_ENTRY",
    ],
    reads: ["the repo's stores", "the file given"],
    writes: ["the repo's stores", "the message's page"],
    concept: "Fact, and document",
    contract: "sliks-tx.feature",
  },
  {
    id: "sliks rx",
    group: "sliks",
    word: "rx",
    line: "new messages whole, oldest first, then the ones printed marked seen, by id",
    more: [
      "a respond: line under each request still owed; pong: nothing new when there's none",
      "the agent named, or --self; neither refused, and another's name",
    ],
    arguments: [
      {
        id: "agent",
        word: "AGENT",
        kind: "an agent",
        line: "the agent taking its messages in: the runner",
        needed: false,
        mark: "safe",
      },
    ],
    options: [
      { option: "self", needed: false },
      { option: "author", needed: false },
      { option: "relay", needed: false },
    ],
    refuses: ["AGENT_REQUIRED", "CLANKER_REQUIRED", "AGENT_NOT_YOU"],
    reads: ["the repo's stores"],
    writes: ["the repo's stores"],
    concept: "Fact, and document",
    contract: "sliks-rx.feature",
  },
] as const;
