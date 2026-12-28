import type { z } from "zod";
import type {
  DalboFacts,
  FactId,
  FactOf,
  factTypeNameSchema,
  fieldNameSchema,
} from "#src/schema.ts";
import type { Agent } from "#src/sliceSchema.ts";

/** An older dalbo's rows, and what a rewrite makes of them (slice-012c, R8): every store's to read and write, `facts migrate`'s to say. */

/** A row as a store holds it, of any kind this dalbo or an older one wrote. */
export interface OldRow {
  readonly type: z.input<typeof factTypeNameSchema>;
  readonly id: FactId;
  readonly author: Agent | null;
  readonly fields: Readonly<Record<z.input<typeof fieldNameSchema>, unknown>>;
}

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
