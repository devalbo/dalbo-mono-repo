import type { Agent, DalboFacts, FactStore, FactTypeName, JsonRoot, Rewrite } from "dalbo-facts";
import { type FactSchema, factTypeNameSchema, filePathSchema } from "dalbo-facts";
import {
  goneRowSchema,
  LineUnreadableError,
  type RowAsWritten,
  type StoreKeeping,
} from "dalbo-store-interface";
import { OLD_FACTS, type Rewriter, rewriteOld, rowWhy } from "./rewrite.ts";

/** A store kept in logs brought up by `facts migrate` (slice-012c, Design 7, A and R8). */

/** What its rewrite asks of the store. */
export type LogsKeeping = Pick<
  StoreKeeping<DalboFacts, FactStore<DalboFacts>, Agent>,
  "rowsAsWritten" | "rewritten"
>;

/** This dalbo's kinds, and an older one's. */
const EVERY_KIND: ReadonlyMap<FactTypeName, FactSchema> = new Map(
  Object.entries<FactSchema>(OLD_FACTS).map(([type, schema]) => [
    factTypeNameSchema.parse(type),
    schema,
  ]),
);

/** The first row that can't be read, as its older kind had it or as this dalbo's, by where it is: null, and they all can. */
const unreadable = (rows: readonly RowAsWritten[], root: JsonRoot): LineUnreadableError | null => {
  for (const row of rows) {
    const why = rowWhy(row);
    if (why !== null && row.at !== null)
      return new LineUnreadableError(
        { store: "jsonl-fs", root: filePathSchema.parse(root) },
        row.at,
        why,
      );
  }
  return null;
};

/** Its old rows rewritten into this dalbo's schema; or the first that doesn't read, nothing changed. Under the folder's lock. */
export const logsRewritten = async (
  store: LogsKeeping,
  root: JsonRoot,
  by: Rewriter,
): Promise<Rewrite | LineUnreadableError> => {
  const rows = await store.rowsAsWritten(EVERY_KIND);
  const refused = unreadable(rows, root);
  if (refused !== null) return refused;
  const rewrite = await rewriteOld(rows, by);
  if (rewrite.gone.length === 0) return rewrite;
  const ids = new Set(rewrite.gone);
  const gone = rows
    .filter(({ id }) => ids.has(id))
    .map(({ type, id }) => goneRowSchema.parse({ type, id }));
  await store.rewritten({ runner: by.runner, gone, rows: rewrite.written });
  return rewrite;
};
