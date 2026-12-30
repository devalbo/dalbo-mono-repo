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

/** Each of `noted` that the store gives, as the fact it was written as. */
export const readBack = async (
  { list }: Pick<CommandStore, "list">,
  noted: readonly Noted[],
): Promise<ReadonlyMap<FactId, FactOf<DalboFacts>>> => {
  const ids = new Set(noted.map(({ id }) => id));
  const kinds = FACT_TYPES.filter((kind) => noted.some(({ type }) => type === kind));
  const read = await Promise.all(
    kinds.map(async (type) => {
      const rows = await list(type);
      return rows
        .filter(({ id }) => ids.has(id))
        .map(({ id, author: _author, ...fields }) => ({
          id,
          fact: ANY_FACT.parse({ type, ...fields }),
        }));
    }),
  );
  return new Map<FactId, FactOf<DalboFacts>>(read.flat().map(({ id, fact }) => [id, fact]));
};
