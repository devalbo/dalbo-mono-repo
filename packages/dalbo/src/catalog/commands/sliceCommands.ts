import { SLOWER, USUAL } from "./longest.ts";

/** The slice commands, built (slice-016a, R12): data the catalog's schema checks at load. */
export const SLICE_COMMANDS = [
  {
    id: "slice add",
    group: "slice",
    word: "add",
    line: "a new slice; dalbo gives the id",
    more: [
      "needs --name, unless --purpose: a purpose subslice is named by its parent and purpose",
      "--owner assigns it in the same write, as slice assign would: both kept, or neither",
    ],
    options: [
      {
        option: "name",
        needed: false,
      },
      {
        option: "parent",
        needed: false,
      },
      {
        option: "purpose",
        needed: false,
      },
      {
        option: "owner",
        needed: false,
      },
      {
        option: "plan",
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
    refuses: ["WRITE_FINISHED"],
    makesANewOne: ["atTime", "sliceId"],
    longest: USUAL,
    concept: "Slice",
    contract: "slice-add.feature",
  },
  {
    id: "slice assign",
    group: "slice",
    word: "assign",
    line: "a slice's owner",
    more: ["the agent is given once: after the slice, or as --owner"],
    arguments: [
      {
        id: "slice",
        word: "SLICE",
        kind: "a slice's id",
        line: "the slice",
        needed: true,
        mark: "safe",
      },
      {
        id: "agent",
        word: "AGENT",
        kind: "an agent",
        line: "its owner",
        needed: false,
        mark: "safe",
      },
    ],
    options: [
      {
        option: "note",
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
      {
        option: "owner",
        needed: false,
      },
    ],
    writes: ["the repo's stores"],
    longest: USUAL,
    concept: "Slice",
    contract: "slice-assign.feature",
  },
  {
    id: "slice set",
    group: "slice",
    word: "set",
    line: "a slice's state, owner or note",
    more: ["--note goes with --state or --owner; alone, it's refused"],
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
    options: [
      {
        option: "state",
        needed: false,
      },
      {
        option: "owner",
        needed: false,
      },
      {
        option: "note",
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
    longest: USUAL,
    concept: "Slice",
    contract: "slice-set.feature",
  },
  {
    id: "slice start",
    group: "slice",
    word: "start",
    line: "a slice's branch and plan, or a purpose subslice's branch",
    more: [
      "a plan from --plan-from or --title, one of the two; a purpose subslice, <slice>.<purpose>, takes neither",
    ],
    arguments: [
      {
        id: "slice",
        word: "SLICE",
        kind: "a slice's id",
        line: "the slice, or a purpose subslice of it",
        needed: true,
        mark: "safe",
      },
    ],
    options: [
      {
        option: "short",
        needed: false,
      },
      {
        option: "onto",
        needed: false,
      },
      {
        option: "in",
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
      {
        option: "plan-from",
        needed: false,
      },
      {
        option: "title",
        needed: false,
      },
    ],
    writes: ["the repo's stores", "with --in: a folder, a branch and its first commit"],
    longest: SLOWER,
    concept: "Slice",
    contract: "slice-start.feature",
  },
  {
    id: "slices",
    word: "slices",
    line: "every slice, a line each",
    more: [
      "--changed and an agent, or --self: each fact of the agent's slices since its last look, a line each",
      "an agent or --self without --changed, or --changed with --state or --owner, is a usage error",
    ],
    arguments: [
      {
        id: "agent",
        word: "AGENT",
        kind: "an agent",
        line: "with --changed, the agent whose slices: its own, or another's view",
        needed: false,
        mark: "safe",
      },
    ],
    options: [
      {
        option: "state",
        needed: false,
      },
      {
        option: "owner",
        needed: false,
      },
      {
        option: "changed",
        needed: false,
      },
      {
        option: "self",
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
    refuses: ["AGENT_REQUIRED", "CLANKER_REQUIRED", "AGENT_INVALID", "AGENT_NOT_YOU"],
    reads: ["the repo's stores"],
    longest: USUAL,
    concept: "Slice",
    contract: "slices.feature",
  },
] as const;
