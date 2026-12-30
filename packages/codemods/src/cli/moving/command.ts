import type { Ended } from "#src/cli/ended.ts";
import { z } from "zod";
import { codemodRefusedSchema } from "#src/codemod.contract.ts";
import {
  movedReportSchema,
  type MovingAround,
  movingRefusedSchema,
  renamedReportSchema,
} from "#src/moving.contract.ts";
import { runMoving } from "#src/run/runMoving.ts";
import type { MovingRead } from "./asked.ts";
import { movingRefusalSaid } from "./refused.ts";
import { movingSaid } from "./said.ts";

const refusedSchema = z.union([codemodRefusedSchema, movingRefusedSchema]);
const reportSchema = z.union([movedReportSchema, renamedReportSchema]);

/** `move` and `rename` (slice-064b). */
export const movingCommand = async (read: MovingRead, around: MovingAround): Promise<Ended> => {
  if (read.kind === "refused") return { lines: movingRefusalSaid(read.refusal), exit: 2 };
  const came = await runMoving(read.asked, read.saving, around);
  const refused = refusedSchema.safeParse(came);
  return refused.success
    ? { lines: movingRefusalSaid(refused.data), exit: 2 }
    : { lines: movingSaid(reportSchema.parse(came)), exit: 0 };
};
