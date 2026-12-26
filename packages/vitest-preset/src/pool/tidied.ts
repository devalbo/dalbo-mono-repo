import { type ShownWords, shownWords } from "dalbo-brands";
import type { TidiedSuite } from "dalbo-shared-dalbo-folder";

/** What `pnpm workers:tidy` says it did (slice-031h2, Design 7): whose each was, and what's free again. */

/** Said before it looks, since it can take as long as a suite has to show it's there. */
export const LOOKING = shownWords(
  "workers:tidy: looking for suites that have stopped, for two minutes at the most",
);

/** As much of one tidied away as is said. */
export interface SaidTidied extends Pick<TidiedSuite, "run" | "freed"> {
  readonly suite: Pick<TidiedSuite["suite"], "package" | "tests" | "pid">;
}

const lineOf = ({ run, suite, freed }: SaidTidied) => {
  const workers = `${freed.length} ${freed.length === 1 ? "worker" : "workers"} free again`;
  const why = run.purpose === null ? "" : `, for ${run.purpose}`;
  return shownWords(
    `workers:tidy: ${suite.package}:${suite.tests}, process ${suite.pid}, in ${run.who ?? "somebody"}'s ${run.command}${why}, was abandoned: ${workers}`,
  );
};

export const tidiedLines = (tidied: readonly SaidTidied[]): readonly ShownWords[] =>
  tidied.length === 0
    ? [shownWords("workers:tidy: nothing is abandoned")]
    : tidied.map((each) => lineOf(each));
