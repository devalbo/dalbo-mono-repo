import { z } from "zod";

/** The roadmap report's shape: the ordered slices still to do, and what's next. */

const count = z.number().int().nonnegative();

export const roadmapData = z.strictObject({
  /** The first ready slice (an agent's own, or one nobody has, when `--agent` is given). */
  next: z.string().nullable(),
  counts: z.strictObject({ open: count, ready: count, blocked: count }),
  slices: z.array(
    z.strictObject({
      /** Its place on the roadmap, from 1. */
      position: count,
      /** Placed by hand (`dalbo slice place`), or inferred: after what it waits on, then by number. */
      placed: z.boolean(),
      slice: z.string(),
      name: z.string().nullable(),
      state: z.string().nullable(),
      owner: z.string().nullable(),
      ready: z.boolean(),
      blockedBy: z.array(z.string()),
      waitsOn: z.array(z.string()),
      children: z.array(z.string()),
      affects: z.array(z.string()),
    }),
  ),
});
