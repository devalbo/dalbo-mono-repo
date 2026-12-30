import { askedBy } from "#src/cli/asked.ts";
import type { Ended } from "#src/cli/ended.ts";
import { movingAskedBy } from "#src/cli/moving/asked.ts";
import { movingCommand } from "#src/cli/moving/command.ts";
import { refusalSaid, reportSaid } from "#src/cli/said.ts";
import { codemodRefusedSchema, codemodReportSchema } from "#src/codemod.contract.ts";
import type { MovingAround } from "#src/moving.contract.ts";
import { runCodemod } from "#src/run/runCodemod.ts";
import type { Text } from "#src/sweeps/code.ts";

/** `pnpm codemod …`, from what's typed to what's printed (slice-064a). */
export const codemodCommand = async (
  argv: readonly Text[],
  around: MovingAround,
): Promise<Ended> => {
  const moving = movingAskedBy(argv);
  if (moving !== null) return movingCommand(moving, around);
  const read = askedBy(argv);
  if (read.kind === "refused") return { lines: refusalSaid(read.refusal), exit: 2 };
  const came = await runCodemod(read.asked, read.saving, around);
  const refused = codemodRefusedSchema.safeParse(came);
  return refused.success
    ? { lines: refusalSaid(refused.data), exit: 2 }
    : { lines: reportSaid(codemodReportSchema.parse(came)), exit: 0 };
};
