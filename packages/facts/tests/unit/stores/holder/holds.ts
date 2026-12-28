import { counted, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { pidSchema } from "#src/basics/processes.ts";
import type { HeldLock } from "#src/basics/lockTiming.ts";
import { commandNameSchema, durationMsSchema, timestampSchema } from "#src/kinds/brands.ts";
import { agentSchema } from "#src/sliceSchema.ts";
import type { Holder, SeenHolding } from "#src/stores/holder.contract.ts";

/** Holders of a lock, for the tests of who's named (slice-033d1). */

const nthSchema = counted("which holder it is", z.int().positive());
export type Nth = Inferred<typeof nthSchema>;
const msSchema = counted("how long a hold was seen, in ms", z.int().nonnegative());
type Ms = Inferred<typeof msSchema>;

/** cl-rp1's `sliks tx`, by a process of its own for each `nth`, had that many seconds past nine. */
export const holderAt = (nth: Nth): Holder => ({
  process: pidSchema.parse(4710 + nth),
  clanker: agentSchema.parse("cl-rp1"),
  command: commandNameSchema.parse("sliks tx"),
  since: timestampSchema.parse(new Date(Date.UTC(2026, 11, 27, 21, 0, nth)).toISOString()),
});

/** `holder` seen for `ms`, by the note beside `beside`. */
export const seenFor = (holder: Holder, ms: Ms, beside: HeldLock): SeenHolding => ({
  beside,
  holder,
  seenForMs: durationMsSchema.parse(ms),
});
