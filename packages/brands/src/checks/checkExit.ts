import { z } from "zod";
import type { Inferred } from "#src/inferred.ts";

/** A check's exit: 0 as it should be, 1 not, 2 when it couldn't be looked at. */
export const checkExitSchema = z.literal([0, 1, 2]);
export type CheckExit = Inferred<typeof checkExitSchema>;
