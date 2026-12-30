import { type DalboFacts, FACT_TYPES, type FactStore, type FilePath } from "dalbo-facts";
import { loggedIn } from "#tests/helpers/jsonStoreHeld.ts";
import { storeOf } from "#tests/helpers/realDalbo.ts";
import type { EndsApart } from "#tests/helpers/sets/world/endsApart.ts";
import {
  type RowDifference,
  rowDifferenceSchema,
  type RowsCompared,
  rowsComparedSchema,
} from "./sets.contract.ts";
import { configuredIn, ofEvolu, ofSqlite } from "./storesRead.ts";

/**
 * After a scenario on all the stores together, every row held alike by the three, field for field
 * (slice-031d, Design 1). A list on all of them gives SQLite's rows, and holds the others to them by id
 * and author alone, so a field one of them kept wrongly would pass every step.
 */

const HELD = ["sqlite", "evolu", "jsonl-fs"] as const;
type Held = (typeof HELD)[number];

/** A store's rows, each as text, by id. */
type Texts = ReadonlyMap<string, string>;

/** A row as text: a field that's null left out, its keys in order, as a store may keep either its own way. */
const textOf = (row: object): string =>
  JSON.stringify(
    Object.fromEntries(
      Object.entries(row)
        .filter(([, value]) => value !== null && value !== undefined)
        .toSorted(([one], [other]) => (one < other ? -1 : 1)),
    ),
  );

const textsIn = async (store: FactStore<DalboFacts>): Promise<Texts> => {
  const texts = new Map<string, string>();
  for (const type of FACT_TYPES) {
    const rows = await store.list(type);
    for (const row of rows) texts.set(row.id, textOf({ ...row, type }));
  }
  return texts;
};

const heldBy = async (workspace: FilePath): Promise<Readonly<Record<Held, Texts>>> => {
  const store = storeOf(workspace);
  return {
    sqlite: (await ofSqlite(store, textsIn)) ?? new Map<string, string>(),
    evolu: new Map((await ofEvolu(store, textsIn)).flatMap((texts) => [...texts])),
    "jsonl-fs": new Map((await loggedIn(workspace)).map(({ fact }) => [fact.id, textOf(fact)])),
  };
};

/** Every row the three don't hold alike, by its id. */
const differencesIn = (held: Readonly<Record<Held, Texts>>): readonly RowDifference[] =>
  [...new Set(HELD.flatMap((store) => [...held[store].keys()]))]
    .toSorted()
    .filter((id) => new Set(HELD.map((store) => held[store].get(id))).size > 1)
    .map((id) =>
      rowDifferenceSchema.parse({
        id,
        rows: Object.fromEntries(HELD.map((store) => [store, held[store].get(id) ?? null])),
      }),
    );

/** Whether `store` alone has the row. */
const onlyIn =
  (store: Held) =>
  ({ rows }: RowDifference): boolean =>
    HELD.every((each) => (rows[each] === null) === (each !== store));

/**
 * What the scenario's steps put in one store by hand, let by where it's as many rows as they said: one more or one
 * fewer, and all of them are shown, since a later command wrote to that store alone.
 */
const lettingBy = (
  differences: readonly RowDifference[],
  { putIn }: Pick<EndsApart, "putIn">,
): readonly RowDifference[] => {
  if (putIn === null) return differences;
  const alone = differences.filter(onlyIn(putIn.store));
  return alone.length === putIn.left
    ? differences.filter((each) => !alone.includes(each))
    : differences;
};

const notLookedAt = (why: string): RowsCompared =>
  rowsComparedSchema.parse({ is: "not-looked-at", why });

export const rowsCompared = async (
  workspace: FilePath,
  apart: Pick<EndsApart, "putIn" | "broken">,
): Promise<RowsCompared> => {
  if (apart.broken) return notLookedAt("broken-by-hand");
  const { types, current } = await configuredIn(storeOf(workspace));
  if (!HELD.every((store) => types.includes(store))) return notLookedAt("not-all-together");
  if (!current) return notLookedAt("not-current");
  const held = await heldBy(workspace);
  const differences = lettingBy(differencesIn(held), apart);
  return rowsComparedSchema.parse(
    differences.length === 0
      ? { is: "alike", rows: held.sqlite.size }
      : { is: "differ", differences },
  );
};

/** The differences as a failed scenario shows them: each id, and its row in each store. */
export const differencesSaid = (differences: readonly RowDifference[]): string =>
  [
    `the stores don't hold the same rows: ${String(differences.length)} ${differences.length === 1 ? "differs" : "differ"}`,
    ...differences.flatMap(({ id, rows }) => [
      `  ${id}`,
      ...HELD.map((store) => `    ${store.padEnd(8)}  ${rows[store] ?? "hasn't it"}`),
    ]),
  ].join("\n");
