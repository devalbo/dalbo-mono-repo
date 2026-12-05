import { z } from "zod";

/** The areas report's shape (design/015): each area of code, who's responsible, and its activity. */

const count = z.number().int().nonnegative();
const ms = z.number().int().nonnegative();

/** Task runs and smells in an area (or outside every area). */
const activity = {
  /** Task runs in the window whose project is in the area. */
  taskRuns: count,
  failed: count,
  medianMs: ms.nullable(),
  /** Smells in each project's latest lint run, by the area of the file. */
  smells: count,
};

export const areasData = z.strictObject({
  areas: z.array(
    z.strictObject({
      area: z.string(),
      principal: z.string().nullable(),
      concerned: z.array(z.string()),
      projects: z.array(z.string()),
      paths: z.array(z.string()),
      note: z.string().nullable(),
      /** Open slices that affect it. */
      slices: z.array(z.string()),
      ...activity,
    }),
  ),
  /** What falls under no area. */
  outside: z.strictObject(activity),
});
