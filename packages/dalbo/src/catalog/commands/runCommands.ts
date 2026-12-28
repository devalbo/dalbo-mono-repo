import { AS_ITS_LINES, AS_THE_CHECKS, TILL_STOPPED, USUAL } from "./longest.ts";

/** `relay`, `usage`, `cmd` and `help`, built (slice-016a, R12): data the catalog's schema checks at load. */
export const RUN_COMMANDS = [
  {
    id: "relay",
    word: "relay",
    line: "the Evolu relay, until stopped",
    options: [
      {
        option: "port",
        needed: false,
      },
    ],
    longest: TILL_STOPPED,
    concept: "Store",
    contract: "relay.feature",
  },
  {
    id: "check",
    word: "check",
    line: "the repo's checks before a step, run by its own program and kept as a run",
    more: ["to run them without dalbo: pnpm check:direct"],
    options: [
      {
        option: "before",
        needed: false,
      },
      {
        option: "reviewing",
        needed: false,
      },
      {
        option: "stop-at-first-failure",
        needed: false,
      },
      {
        option: "cached",
        needed: false,
      },
      {
        option: "author",
        needed: false,
      },
    ],
    longest: AS_THE_CHECKS,
    concept: "Check run",
    contract: "check.feature",
  },
  {
    id: "runs",
    word: "runs",
    line: "the runs of checks this computer has kept, newest first; one, with its stages and each check",
    arguments: [
      {
        id: "run",
        word: "RUN",
        kind: "a run's id",
        line: "one run, by the id the list gives it",
        needed: false,
        mark: "safe",
      },
    ],
    options: [
      {
        option: "commit",
        needed: false,
      },
      {
        option: "agent",
        needed: false,
      },
      {
        option: "author",
        needed: false,
      },
    ],
    longest: USUAL,
    concept: "Check run",
    contract: "runs.feature",
  },
  {
    id: "usage",
    word: "usage",
    line: "what's been run here: counts, time and outcomes, by command and agent",
    options: [
      {
        option: "command",
        needed: false,
      },
      {
        option: "agent",
        needed: false,
      },
      {
        option: "since",
        needed: false,
      },
      {
        option: "block",
        needed: false,
      },
      {
        option: "locks",
        needed: false,
      },
      {
        option: "trouble",
        needed: false,
      },
      {
        option: "json",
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
    longest: USUAL,
    concept: "Run, and its stages",
    contract: "usage.feature",
  },
  {
    id: "cmd",
    word: "cmd",
    line: "a block of dalbo and git lines, run and kept",
    more: [
      "its lines after --, as a block writes them: every word after it a line, one starting with - too",
    ],
    arguments: [
      {
        id: "block",
        word: "BLOCK",
        kind: "a block's id",
        line: "the block's id",
        needed: true,
        mark: "safe",
      },
      {
        id: "line",
        word: "LINE",
        kind: "a dalbo or git line",
        line: "each line to run",
        needed: true,
        mark: "safe",
        many: true,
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
    writes: ["the repo's stores"],
    longest: AS_ITS_LINES,
    concept: "Run, and its stages",
    contract: "cmd.feature",
  },
  {
    id: "help",
    word: "help",
    line: "every command's usage",
    longest: USUAL,
    concept: "Run, and its stages",
    contract: "common.feature",
  },
] as const;
