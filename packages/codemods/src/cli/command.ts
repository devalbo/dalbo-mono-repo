import type { ShownWords } from "dalbo-brands";
import type { z } from "zod";
import { askedBy } from "#src/cli/asked.ts";
import { refusalSaid, reportSaid } from "#src/cli/said.ts";
import type { CodemodAround, codemodExitSchema } from "#src/codemod.contract.ts";
import { runCodemod } from "#src/run/runCodemod.ts";

/** What's printed, and what it ends with: a report on stdout, a refusal on stderr. */
export interface Ended {
  readonly lines: readonly ShownWords[];
  readonly exit: z.infer<typeof codemodExitSchema>;
}

/** `pnpm codemod …`, from what's typed to what's printed (slice-064a). */
export const codemodCommand = async (
  argv: readonly unknown[],
  around: CodemodAround,
): Promise<Ended> => {
  const read = askedBy(argv);
  const came = "refused" in read ? read : await runCodemod(read.asked, read.saving, around);
  return "refused" in came
    ? { lines: refusalSaid(came), exit: 2 }
    : { lines: reportSaid(came), exit: 0 };
};
