import type { Timestamp, DalboFacts, FactOf, Agent } from "dalbo-facts";

/**
 * Each query's own `since` (slice-012d, Design 6; contract, "`since`, each query's own"): the
 * `startedAt` of the agent's last run that was a look for it, and succeeded. Pure: the mount gives
 * the runs, kept and pending both, and says which agent each one looked for.
 */

/** A run as `since` reads it: what was run and how it ended, and whose run it was. */
export interface Ran {
  readonly author: Agent | null;
  readonly ran: Pick<
    FactOf<DalboFacts, "commandRan">,
    "commandName" | "commandTyped" | "commandOutcome" | "startedAt"
  >;
}

/**
 * Which agent a run was a look for, by the query's own commands and words; null for any other run,
 * a `--check`, or one whose words don't parse (POLL-10). The mount's, from the commands' parsers.
 */
export type LookedFor = (run: Ran) => Agent | null;

/** The later of two times, either maybe none. */
const later = (a: Timestamp | null, b: Timestamp): Timestamp => (a !== null && a > b ? a : b);

/**
 * When `agent` last looked: its own runs alone, done, each a look for itself; null when it never
 * has. A run naming another agent, or by another for it, moves nothing (SINCE-02).
 */
export const sinceOf = (
  runs: readonly Ran[],
  agent: Agent,
  lookedFor: LookedFor,
): Timestamp | null =>
  runs
    .filter(
      (run) =>
        run.author === agent && run.ran.commandOutcome === "done" && lookedFor(run) === agent,
    )
    .reduce<Timestamp | null>((last, run) => later(last, run.ran.startedAt), null);

/** What a look tells: what's timed from the last one's start, in, up to its own, out; from the first there is, where it's the first (slice-033c, Design 7). */
export interface Told {
  readonly from: Timestamp | null;
  readonly until: Timestamp;
}

/** Whether a look tells what's timed `at`: each time is told by one look, and only one. */
export const tells = ({ from, until }: Told, at: Timestamp): boolean =>
  at < until && (from === null || at >= from);
