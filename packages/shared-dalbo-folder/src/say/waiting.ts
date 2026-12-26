import { type ShownWords, shownWords } from "dalbo-brands";
import type { Workers } from "#src/machine.contract.ts";
import type { SaidWhileWaiting } from "#src/sharedDalboFolder.contract.ts";
import type { RunAndSuites } from "#src/sharedRecord.contract.ts";

/** What a suite that waits says each minute (slice-031h2, Design 2): how many workers it waits for, and who has them. */

const counted = (many: Workers) => `${many} worker${many === 1 ? "" : "s"}`;

const holders = ({ run, suites }: RunAndSuites): readonly ShownWords[] =>
  suites
    .filter(({ workers }) => workers.length > 0)
    .map(({ suite, workers }) =>
      shownWords(
        `${suite.package}:${suite.tests} ${workers.length} (${run.who ?? "somebody"}'s ${run.command}, process ${suite.pid})`,
      ),
    );

export const waitingLine: SaidWhileWaiting = (waitsFor, running) => {
  const has = running.flatMap((each) => holders(each));
  return shownWords(
    has.length === 0
      ? `waiting for ${counted(waitsFor)}: those ahead are to have theirs first`
      : `waiting for ${counted(waitsFor)}; held by ${has.join(", ")}`,
  );
};
