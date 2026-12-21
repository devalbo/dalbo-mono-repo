/**
 * The options the message commands take (slice-012d, Design 1 and 5 to 7), apart from `options.ts`
 * for its length: the same data, read into `OPTIONS` and checked by the catalog's schema at load.
 */
export const SLIKS_OPTIONS = [
  {
    id: "file",
    word: "--file",
    kind: "a file",
    line: "the message's text from this file, in place of TEXT",
    mark: "safe",
  },
  {
    id: "to",
    word: "--to",
    kind: "agents",
    line: "whom it's to, agents comma-separated, or nobody: one, direct; several, a group",
    mark: "safe",
  },
  {
    id: "re",
    word: "--re",
    kind: "a message's reference",
    line: "a message it answers, as cl-vk7/181; given again for each",
    mark: "safe",
  },
  {
    id: "supersedes",
    word: "--supersedes",
    kind: "a message's reference",
    line: "a message of the writer's own that this one stands in place of",
    mark: "safe",
  },
  {
    id: "about",
    word: "--about",
    kind: "a reference",
    line: "what it's about, a slice or a message as cl-vk7/181: its whole text highlighted about it",
    mark: "safe",
  },
  {
    id: "label",
    word: "--label",
    kind: "a label",
    line: "what it is, as it's written: nit, smell, wish or finding",
    mark: "safe",
  },
  {
    id: "exit-code",
    word: "--exit-code",
    kind: "no value",
    line: "exit 0 with nothing to do, 1 with something, 2 unable",
    mark: "safe",
  },
  {
    id: "changed",
    word: "--changed",
    kind: "no value",
    line: "each fact of the agent's slices since its last look, instead of the list",
    mark: "safe",
  },
  {
    id: "self",
    word: "--self",
    kind: "no value",
    line: "the agent running it, from DALBO_CLANKER, said back first; unset or empty, refused",
    mark: "safe",
  },
  {
    id: "for-the-record",
    word: "--for-the-record",
    kind: "no value",
    line: "a direct message asking nothing: never a request",
    mark: "safe",
  },
  {
    id: "asks",
    word: "--asks",
    kind: "no value",
    line: "to several, a direct request to each, one message apiece",
    mark: "safe",
  },
] as const;
