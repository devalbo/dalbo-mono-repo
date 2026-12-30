import {
  type Agent,
  type DalboFacts,
  factIdSchema,
  FACTS,
  factTypeNameSchema,
  type FilePath,
  type KeptOf,
} from "dalbo-facts";
import { factOf, fullRawOf, idOf } from "dalbo-facts/shared-test";
import type { RowAsWritten } from "dalbo-store-interface";
import { ANOTHER, AT, ME, sliceCalled, type StepWord } from "#tests/helpers/owed/words.ts";

/**
 * What an older dalbo wrote (slice-062d): the one before messages were related to each other (slice-012c). It had no `slikRelatesTo`,
 * and its `slikWritten` said in a field of its own, `replacesSlikId`, which message it was in place of.
 */

export const SLIK_WRITTEN = factTypeNameSchema.parse("slikWritten");
export const OLD_WRITTEN = FACTS.slikWritten.extend({ replacesSlikId: factIdSchema.nullable() });
const { slikRelatesTo: _since, ...HAD } = FACTS;
export const OLDER = { ...HAD, slikWritten: OLD_WRITTEN };
export type OlderRow = KeptOf<typeof OLDER>;
/** The older dalbo's store in `top` made, and these rows in it. */
export type Leaves = (top: FilePath, rows: readonly OlderRow[]) => Promise<void>;

const slice = (name: StepWord, author: Agent): OlderRow & KeptOf<DalboFacts> => {
  const fact = sliceCalled(name);
  return { id: idOf(fact, author), author, fact };
};

/** The older dalbo's message of this number, in place of another; its id and that one's are made up. */
const oldMessage = (author: Agent, number: 1 | 2 | 3 | 4): OlderRow => {
  const { type: _type, ...fields } = factOf("slikWritten", {
    ...fullRawOf("slikWritten"),
    slikNumber: number,
    atTime: AT,
  });
  const replacesSlikId = factIdSchema.parse(`${String(number).repeat(21)}A`);
  return {
    id: factIdSchema.parse(`old-${String(number).repeat(17)}A`),
    author,
    fact: { type: "slikWritten", ...OLD_WRITTEN.parse({ ...fields, replacesSlikId }) },
  };
};

/** Two slices, by two authors, just as this dalbo has them. */
export const TWO_SLICES = [slice("one", ME), slice("two", ANOTHER)];
/** One message with the field this dalbo hasn't. */
export const ONE_OLD = oldMessage(ME, 1);
/** Four, by two authors. */
export const OLD_ROWS: readonly OlderRow[] = [
  ONE_OLD,
  oldMessage(ME, 2),
  oldMessage(ANOTHER, 3),
  oldMessage(ANOTHER, 4),
];
export const isOld = ({ id }: Pick<RowAsWritten, "id">): boolean =>
  OLD_ROWS.some((row) => row.id === id);

/** What a store is left with, by name, since a process of its own leaves it. */
export type Left = "two-slices" | "one-old" | "all-old";
const LEFT: Readonly<Record<Left, readonly OlderRow[]>> = {
  "two-slices": TWO_SLICES,
  "one-old": [ONE_OLD],
  "all-old": OLD_ROWS,
};
export const leftCalled = (name: StepWord | undefined): readonly OlderRow[] => {
  const found = Object.entries(LEFT).find(([each]) => each === name);
  if (found === undefined) throw new Error(`nothing is left by the name of ${String(name)}`);
  return found[1];
};

/** One as a store has it: SQLite's has lost the field once the store's brought up. */
const LEFT_WRITTEN = OLD_WRITTEN.partial({ replacesSlikId: true });
/** What an old message becomes: the same without the field, its id made afresh of what's left. */
export const newOf = ({ author, fields }: RowAsWritten): KeptOf<DalboFacts> => {
  if (author === null) throw new Error("an old message has somebody who wrote it");
  const { replacesSlikId: _gone, ...left } = LEFT_WRITTEN.parse(fields);
  const now = factOf("slikWritten", left);
  return { id: idOf(now, author), author, fact: now };
};
const { type: _type, ...oldFields } = ONE_OLD.fact;
/** The id of the first of them, written again. */
export const NEW_ID = newOf({
  type: SLIK_WRITTEN,
  id: ONE_OLD.id,
  author: ME,
  fields: oldFields,
  at: null,
}).id;
