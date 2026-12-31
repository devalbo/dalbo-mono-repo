import { type Inferred, shownWordsSchema } from "dalbo-brands";
import { z } from "zod";
import { dalboVersionSchema, timestampSchema } from "#src/kinds/brands.ts";
import type { JsonFields } from "./fieldValue.ts";
import type { Agent } from "#src/sliceSchema.ts";

/** What any row says of where it's from, and none of its words: its kind, when, and by which dalbo where it keeps that. */
const madeSchema = z.object({
  type: shownWordsSchema,
  atTime: timestampSchema,
  dalboVersion: dalboVersionSchema.nullish().transform((version) => version ?? null),
});
type Made = Inferred<typeof madeSchema>;

/** A row as it's given, right or wrong: its kind, and whatever else. */
export interface RowGiven extends JsonFields {
  readonly type: z.input<typeof shownWordsSchema>;
}

/** A row at fault, so that one left by another run isn't put down to this one (slice-033d, Design 3). With no author it's being written now, and so is the writer's. */
export interface RowAt {
  readonly type: Made["type"];
  readonly author: Agent | null;
  readonly at: Made["atTime"];
  readonly dalbo: Made["dalboVersion"];
}

/** Which row `fact` is, for a fault's report; null for one with no time, as a wrong one may have none. */
export const rowAt = (fact: RowGiven, author: Agent | null): RowAt | null => {
  const made = madeSchema.safeParse(fact);
  if (!made.success) return null;
  const { type, atTime: at, dalboVersion: dalbo } = made.data;
  return { type, author, at, dalbo };
};

/** A row a store wouldn't take, and which it was. */
export class RowRefusedError extends Error {
  readonly row: RowAt | null;

  constructor(words: Error["message"], row: RowAt | null, options?: ErrorOptions) {
    super(words, options);
    this.name = "RowRefusedError";
    this.row = row;
  }
}

/** The row `thrown` was over, or that what caused it was; null where it was over none. */
export const rowRefusedIn = (thrown: Error): RowAt | null => {
  if (thrown instanceof RowRefusedError) return thrown.row;
  return thrown.cause instanceof Error ? rowRefusedIn(thrown.cause) : null;
};
