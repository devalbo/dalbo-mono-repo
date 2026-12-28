import type { Inferred, ShownWords } from "dalbo-brands";
import { askedBy } from "#src/cli/asked.ts";
import { refusalSaid, reportSaid } from "#src/cli/said.ts";
import {
  type CodemodAround,
  type codemodExitSchema,
  codemodRefusedSchema,
  codemodReportSchema,
} from "#src/codemod.contract.ts";
import { runCodemod } from "#src/run/runCodemod.ts";
import type { Text } from "#src/sweeps/code.ts";

/** What's printed, and what it ends with: a report on stdout, a refusal on stderr. */
export interface Ended {
  readonly lines: readonly ShownWords[];
  readonly exit: Inferred<typeof codemodExitSchema>;
}

/** `pnpm codemod …`, from what's typed to what's printed (slice-064a). */
export const codemodCommand = async (
  argv: readonly Text[],
  around: CodemodAround,
): Promise<Ended> => {
  const read = askedBy(argv);
  if (read.kind === "refused") return { lines: refusalSaid(read.refusal), exit: 2 };
  const came = await runCodemod(read.asked, read.saving, around);
  const refused = codemodRefusedSchema.safeParse(came);
  return refused.success
    ? { lines: refusalSaid(refused.data), exit: 2 }
    : { lines: reportSaid(codemodReportSchema.parse(came)), exit: 0 };
};
