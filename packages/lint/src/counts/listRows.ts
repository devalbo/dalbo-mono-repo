import { counted, defaultBranded, type Inferred, type ShownWords, shownWords } from "dalbo-brands";
import { z } from "zod";
import { approvalSchema, type RowRead } from "#src/counts/held/listsHeld.contract.ts";

/** A row of an approved list, whichever list it's in, and what's read of one (slices 023h, 047d). */

export const manySchema = counted("how many a row lets by", z.number().int().positive());
/** A row, by what it's for; null where it lets by a thing, and says no count. */
export interface Row {
  readonly name: ShownWords;
  readonly says: Inferred<typeof manySchema> | null;
  /** The approval on the row itself, for lists-held (slice-047d). */
  readonly approvedBy: RowRead["approvedBy"];
  /** What lists-held knows it by, where its name isn't one row's alone. */
  readonly heldAs?: ShownWords;
}
export const row = (name: ShownWords, says: Row["says"], approvedBy: Row["approvedBy"]): Row => ({
  name,
  says,
  approvedBy,
});

export const word = defaultBranded("ListWord", z.string()).schema();
/** An approval in its parts; a sentence, as the lists had them before slice-047d, is nobody's in particular. */
export const approvedBy = z
  .union([approvalSchema, word.transform(() => null)])
  .nullable()
  .default(null);
const parts = z.record(word, z.json());
/** Said in one way whatever order its parts are written in, so moving one is no change. */
const inOneOrder = (value: z.core.util.JSONType): ShownWords =>
  shownWords(
    JSON.stringify(value, (_key, held: z.core.util.JSONType) => {
      const read = parts.safeParse(held);
      return read.success
        ? Object.fromEntries(Object.entries(read.data).toSorted(([a], [b]) => (a < b ? -1 : 1)))
        : held;
    }),
  );

/**
 * How lint-counts is measured: each rule with finds for later, by its name and the options that let them by, so letting more by is a new one;
 * and all the rest as one, its text the name.
 */
export const measuredRows = z
  .looseObject({
    measuredApprovedBy: approvedBy,
    measured: z
      .looseObject({
        forLater: z
          .array(z.looseObject({ rule: word, letBy: z.json().default(null), approvedBy }))
          .default([]),
      })
      .catchall(z.json()),
  })
  .transform(({ measured: { forLater, ...measured }, measuredApprovedBy }) => [
    ...forLater.map((one) =>
      row(shownWords(`forLater: ${one.rule} ${inOneOrder(one.letBy)}`), null, one.approvedBy),
    ),
    row(shownWords(`measured: ${inOneOrder(measured)}`), null, measuredApprovedBy),
  ]);
