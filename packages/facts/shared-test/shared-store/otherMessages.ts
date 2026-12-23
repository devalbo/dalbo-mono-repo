import { z } from "zod";
import type { Inferred } from "dalbo-brands";
import { otherEndedSchema } from "./sharedStore.contract.ts";

/** What the test and the other dalbo say to each other, over Node's channel between two processes. */

export const toOtherSchema = z.enum(["write", "keep", "list", "close"]);
export type ToOther = Inferred<typeof toOtherSchema>;

/** Ready, once its store is open; begun, before what was asked is tried; then how that ended. */
export const fromOtherSchema = z.discriminatedUnion("is", [
  z.strictObject({ is: z.literal("ready") }),
  z.strictObject({ is: z.literal("begun") }),
  z.strictObject({ is: z.literal("ended"), how: otherEndedSchema }),
]);
export type FromOther = Inferred<typeof fromOtherSchema>;
