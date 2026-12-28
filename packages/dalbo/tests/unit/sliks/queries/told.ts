import { type Timestamp, timestampSchema } from "dalbo-facts";
import type { Told } from "#src/sliks/queries/since.ts";

/** What a look tells from `from` on, begun long after every row the queries' tests make. */
export const toldFrom = (from: Timestamp | null): Told => ({
  from,
  until: timestampSchema.parse("9999-01-01T00:00:00.000Z"),
});
