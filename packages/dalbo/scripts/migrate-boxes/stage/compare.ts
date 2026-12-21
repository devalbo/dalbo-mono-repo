import type { AgentName } from "../../../src/facts/kinds/brands.ts";
import type { DalboFacts } from "../../../src/facts/schema.ts";
import type { FactStore } from "../../../src/facts/store.ts";
import { type ReportedLine, reportedLineSchema, type StagedRow } from "../migrate.contract.ts";

/**
 * `rows-as-staged` (answers 68 to 70): the rows the store holds and the folder's staged ones, each by key and field,
 * its path and line aside (a store has neither); devalbo's seens by key alone, their time the run's (answer 4). A row
 * is its owner's: a message and its relations its writer's, a seen its reader's.
 */

/** A row as it's compared: whose, its key, and its fields as text. */
export interface Compared {
  readonly owner: AgentName;
  readonly key: string;
  readonly fields: string;
}

type Key = Extract<StagedRow, { readonly kind: "message" }>["key"];

const keyText = ({ writer, number }: Key): string => `${writer} msg ${String(number)}`;

const DEVALBO = "devalbo";

type Relation = Extract<StagedRow, { readonly kind: "relation" }>["key"];
type Seen = Extract<StagedRow, { readonly kind: "seen" }>["key"];
type Message = Pick<
  Extract<StagedRow, { readonly kind: "message" }>,
  "key" | "atTime" | "text" | "to"
>;
type At = StagedRow["atTime"];

const messageCompared = ({ key, atTime, text, to }: Message): Compared => ({
  owner: key.writer,
  key: `message ${keyText(key)}`,
  fields: JSON.stringify({ atTime, text, to }),
});

const relationCompared = ({ message, relation, target }: Relation, atTime: At): Compared => ({
  owner: message.writer,
  key: `relation ${keyText(message)} ${relation} ${keyText(target)}`,
  fields: JSON.stringify({ atTime }),
});

const seenCompared = ({ message, reader }: Seen, atTime: At): Compared => ({
  owner: reader,
  key: `seen ${keyText(message)} by ${reader}`,
  fields: reader === DEVALBO ? "{}" : JSON.stringify({ atTime }),
});

/** A staged row, as it's compared. */
export const comparedOfStaged = (row: StagedRow): Compared => {
  if (row.kind === "message") return messageCompared(row);
  if (row.kind === "relation") return relationCompared(row.key, row.atTime);
  return seenCompared(row.key, row.atTime);
};

/** A message's key by its row's id, or a throw: a store's relation or seen names a message it holds. */
const keyOfId = (keys: ReadonlyMap<string, Key>, id: string): Key => {
  const key = keys.get(id);
  if (key === undefined)
    throw new Error(`the store has a row naming ${id}, which has no message row`);
  return key;
};

/** The store's slik rows, as they're compared. */
export const comparedOfStore = async (
  store: Pick<FactStore<DalboFacts>, "list">,
): Promise<readonly Compared[]> => {
  const written = await store.list("slikWritten");
  const keys = new Map(
    written.map((row): [string, Key] => [
      String(row.id),
      { writer: row.writtenByAgent, number: row.slikNumber },
    ]),
  );
  const addressed = await store.list("slikAddressedTo");
  const messages = written.map((row) =>
    messageCompared({
      key: keyOfId(keys, String(row.id)),
      atTime: row.atTime,
      text: row.slikText,
      to: addressed
        .flatMap((each) => (String(each.slikId) === String(row.id) ? [each.toAgent] : []))
        .toSorted(),
    }),
  );
  const relations = (await store.list("slikRelatesTo")).map((row) =>
    relationCompared(
      {
        message: keyOfId(keys, row.slikId),
        relation: row.relation,
        target: keyOfId(keys, row.toSlikId),
      },
      row.atTime,
    ),
  );
  const seens = (await store.list("slikSeen")).map((row) =>
    seenCompared({ message: keyOfId(keys, row.slikId), reader: row.seenByAgent }, row.atTime),
  );
  return [...messages, ...relations, ...seens];
};

/** Each row the store and the folder hold otherwise: written and not staged, staged and not written, or differing. */
export const rowsApart = (
  staged: readonly Compared[],
  written: readonly Compared[],
): readonly { readonly owner: AgentName; readonly line: ReportedLine }[] => {
  const stagedBy = new Map(staged.map((row) => [row.key, row]));
  const writtenBy = new Map(written.map((row) => [row.key, row]));
  return [
    ...written.flatMap(({ owner, key, fields }) => {
      const was = stagedBy.get(key);
      if (was === undefined)
        return [{ owner, line: reportedLineSchema.parse(`${key}: written, not staged`) }];
      return was.fields === fields
        ? []
        : [
            {
              owner,
              line: reportedLineSchema.parse(`${key}: written ${fields}, staged ${was.fields}`),
            },
          ];
    }),
    ...staged.flatMap(({ owner, key }) =>
      writtenBy.has(key)
        ? []
        : [{ owner, line: reportedLineSchema.parse(`${key}: staged, not written`) }],
    ),
  ];
};
