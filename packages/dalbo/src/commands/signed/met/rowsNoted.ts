import {
  type DalboFacts,
  FACT_TYPES,
  type FactId,
  type FactOf,
  factOfSchema,
  FACTS,
  type FactTypeName,
  factTypeNameSchema,
} from "dalbo-facts";
import type { Note } from "dalbo-store-interface";
import type { CommandStore } from "#src/commands/signed/commandStore.ts";

/** The rows a note names, read back (slice-062g, Design 8 and 9), its author's runs apart: every write carries those that waited. */

type Noted = Note["rows"][number];

const RAN = factTypeNameSchema.parse("commandRan");
const OF_A_RUN: ReadonlySet<FactTypeName> = new Set<FactTypeName>([
  RAN,
  factTypeNameSchema.parse("measured"),
]);

/** A command's own rows, and the runs that went with them. */
export interface RowsNoted {
  readonly own: readonly Noted[];
  readonly runs: readonly Noted[];
}

export const notedIn = ({ rows }: Pick<Note, "rows">): RowsNoted => ({
  own: rows.filter(({ type }) => !OF_A_RUN.has(type)),
  runs: rows.filter(({ type }) => type === RAN),
});

const ANY_FACT = factOfSchema(FACTS);

/**
 * Each of `noted` that the store gives, as the fact it was written as. They're asked for by their ids alone, so that it can be done under the
 * lock: a `list` that met a gap elsewhere would wait there for its own command's turn to end.
 */
export const readBack = async (
  { everyRowOf }: Pick<CommandStore, "everyRowOf">,
  noted: readonly Noted[],
): Promise<ReadonlyMap<FactId, FactOf<DalboFacts>>> => {
  const kinds = FACT_TYPES.filter((kind) => noted.some(({ type }) => type === kind));
  const read = await Promise.all(
    kinds.map(async (type) => {
      const ids = new Set(noted.filter((row) => row.type === type).map(({ id }) => id));
      const rows = await everyRowOf(type, ids);
      return rows.map(({ id, author: _author, ...fields }) => ({
        id,
        fact: ANY_FACT.parse({ type, ...fields }),
      }));
    }),
  );
  return new Map<FactId, FactOf<DalboFacts>>(read.flat().map(({ id, fact }) => [id, fact]));
};
