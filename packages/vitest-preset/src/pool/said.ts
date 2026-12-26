import { type ShownWords, shownWords } from "dalbo-brands";
import type { SuiteStarting, Workers } from "dalbo-shared-dalbo-folder";

/** What a suite says of its workers as it starts, on stderr (slice-031h): "4 of 13 workers", and for what. */
export const gotLine = (
  workers: Workers,
  inAll: Workers,
  { package: name, tests, workspace }: Pick<SuiteStarting, "package" | "tests" | "workspace">,
): ShownWords =>
  shownWords(
    `vitest-preset: ${workers} of ${inAll} ${inAll === 1 ? "worker" : "workers"} for ${workspace} ${name}:${tests}`,
  );
