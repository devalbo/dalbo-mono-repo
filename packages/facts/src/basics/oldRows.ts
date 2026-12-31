import { z } from "zod";
import {
  type DalboFacts,
  type FactId,
  type FactOf,
  type factTypeNameSchema,
  storedHeadSchema,
} from "#src/schema.ts";
import type { JsonFields } from "#src/basics/fieldValue.ts";
import type { Agent } from "#src/sliceSchema.ts";

/** An older dalbo's rows, and what a rewrite makes of them (slice-012c, R8): every store's to read and write, `facts migrate`'s to say. */

/** A row as a store holds it, of any kind this dalbo or an older one wrote. */
export interface OldRow {
  readonly type: z.input<typeof factTypeNameSchema>;
  readonly id: FactId;
  readonly author: Agent | null;
  readonly fields: JsonFields;
}

/**
 * A row as a database's table gives it, for a store to make an `OldRow` of. What JSON hasn't, and no kind has a field for, is read as what
 * it has, bytes as a list of them and an endless number in words, so whoever checks the row refuses it by its name.
 */
export const tableRowSchema = storedHeadSchema.catchall(
  z.union([
    z.json(),
    z.instanceof(Uint8Array).transform((bytes) => [...bytes]),
    z.literal([Infinity, -Infinity]).transform(String),
  ]),
);

/** A row written by the rewrite, with its id, and the old row it was made from, if any. */
export interface RewrittenRow {
  readonly fact: FactOf<DalboFacts>;
  readonly id: FactId;
  readonly author: Agent;
}

/** What the rewrite did: the old rows gone, the rows written, and each old id's new one. */
export interface Rewrite {
  readonly gone: readonly FactId[];
  readonly written: readonly RewrittenRow[];
  readonly ids: ReadonlyMap<FactId, FactId>;
}
