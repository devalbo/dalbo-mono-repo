import type { FilePath } from "../../../src/adapters/ports.ts";
import type { AgentName } from "../../../src/facts/kinds/brands.ts";
import { factId } from "../../../src/facts/factId.ts";
import {
  type DalboFacts,
  type FactId,
  type FactOf,
  FACTS,
  parseStored,
} from "../../../src/facts/schema.ts";
import { agentSchema } from "../../../src/facts/sliceSchema.ts";
import type { FactStore } from "../../../src/facts/store.ts";
import type { StagedRow } from "../migrate.contract.ts";
import type { Making } from "../rows/making.ts";
import { keyOf } from "../rows/messages.ts";

/**
 * A staged folder's rows (answers 68, 70): each staged line read back as the rows it stands for, their ids as a store
 * would make them, listed as a store lists; and a run's made rows back into staged lines, in key's order. Pure.
 */

type Fact = FactOf<DalboFacts>;
type SlikType = "slikWritten" | "slikAddressedTo" | "slikRelatesTo" | "slikSeen";
type Key = Extract<StagedRow, { readonly kind: "message" }>["key"];

/** A row as a store holds it: its type, its fields, its id and author. */
interface StoredRow {
  readonly type: SlikType;
  readonly fields: Readonly<Record<string, unknown>>;
  readonly id: FactId;
  readonly author: AgentName;
}

/** The staged rows read back: each as a store holds it, and each message's id to its key. */
export interface StagedHeld {
  readonly rows: readonly StoredRow[];
  readonly keys: ReadonlyMap<string, Key>;
}

const stored = async (type: SlikType, fields: StoredRow["fields"], author: AgentName) => ({
  type,
  fields,
  id: await factId({ type, ...fields }, agentSchema.parse(author)),
  author,
});

/** A message's rows: written, then to each it's to. */
const messageRows = async (
  row: Extract<StagedRow, { kind: "message" }>,
  repoId: Making["repoId"],
) => {
  const { key, atTime, text, to } = row;
  const written = await stored(
    "slikWritten",
    { repoId, atTime, writtenByAgent: key.writer, slikNumber: key.number, slikText: text },
    key.writer,
  );
  const addressed = await Promise.all(
    to.map((toAgent) =>
      stored("slikAddressedTo", { atTime, slikId: written.id, toAgent }, key.writer),
    ),
  );
  return { written, addressed };
};

/** The id of a staged message, or a throw: a relation or seen is staged only after its message's row. */
const idIn = (ids: ReadonlyMap<string, FactId>, { writer, number }: Key): FactId => {
  const id = ids.get(keyOf(writer, number));
  if (id === undefined)
    throw new Error(`staged rows name ${writer} msg ${String(number)}, never staged`);
  return id;
};

/** The staged lines as the rows they stand for. */
export const stagedHeld = async (
  lines: readonly StagedRow[],
  repoId: Making["repoId"],
): Promise<StagedHeld> => {
  const rows: StoredRow[] = [];
  const ids = new Map<string, FactId>();
  const keys = new Map<string, Key>();
  for (const line of lines) {
    if (line.kind !== "message") continue;
    const { written, addressed } = await messageRows(line, repoId);
    rows.push(written, ...addressed);
    ids.set(keyOf(line.key.writer, line.key.number), written.id);
    keys.set(String(written.id), line.key);
  }
  for (const line of lines) {
    if (line.kind === "relation") {
      const { message, relation, target } = line.key;
      const fields = {
        atTime: line.atTime,
        slikId: idIn(ids, message),
        toSlikId: idIn(ids, target),
        relation,
      };
      rows.push(await stored("slikRelatesTo", fields, message.writer));
    } else if (line.kind === "seen") {
      const { message, reader } = line.key;
      const fields = { atTime: line.atTime, slikId: idIn(ids, message), seenByAgent: reader };
      rows.push(await stored("slikSeen", fields, reader));
    }
  }
  return { rows, keys };
};

/** The staged rows, listed as a store lists them. */
export const stagedListing = ({ rows }: StagedHeld): Pick<FactStore<DalboFacts>, "list"> => ({
  list: (type) =>
    Promise.resolve(
      rows
        .filter((row) => row.type === type)
        .map(({ fields, id, author }) => parseStored(FACTS[type], { ...fields, id, author })),
    ),
});

/** Where a run's made rows are staged from: each message's file, the inbox, each seen's line. */
export interface StagedFrom {
  readonly me: Making["me"];
  readonly paths: ReadonlyMap<string, FilePath>;
  readonly inbox: FilePath | null;
  readonly lines: ReadonlyMap<string, number>;
}

const keyIn = (keys: ReadonlyMap<string, Key>, id: string): Key => {
  const key = keys.get(id);
  if (key === undefined) throw new Error(`a made row names ${id}, which has no message row`);
  return key;
};

const pathIn = (from: StagedFrom, { writer, number }: Key): FilePath => {
  const path = from.paths.get(keyOf(writer, number));
  if (path === undefined)
    throw new Error(`${writer} msg ${String(number)} has no file in this run`);
  return path;
};

/** The inbox line a made seen was first read from, 0 for devalbo's, or a throw: every seen made has one. */
const lineIn = (from: StagedFrom, id: string): number => {
  const line = from.lines.get(id);
  if (line === undefined) throw new Error(`a made seen of ${id} has no line it was read from`);
  return line;
};

/** The made messages' ids to their keys, beside the staged ones. */
const keysWith = async (facts: readonly Fact[], held: StagedHeld, me: Making["me"]) => {
  const keys = new Map(held.keys);
  for (const fact of facts) {
    if (fact.type !== "slikWritten") continue;
    keys.set(String(await factId(fact, me)), {
      writer: fact.writtenByAgent,
      number: fact.slikNumber,
    });
  }
  return keys;
};

/** A run's made rows as staged lines: a message with whom it's to folded in, a relation, a seen. */
export const stagedOfMade = async (
  facts: readonly Fact[],
  held: StagedHeld,
  from: StagedFrom,
): Promise<readonly StagedRow[]> => {
  const keys = await keysWith(facts, held, from.me);
  const staged: StagedRow[] = [];
  for (const fact of facts) {
    if (fact.type === "slikWritten") {
      const key = { writer: fact.writtenByAgent, number: fact.slikNumber };
      const id = String(await factId(fact, from.me));
      const to = facts.flatMap((each) =>
        each.type === "slikAddressedTo" && String(each.slikId) === id ? [each.toAgent] : [],
      );
      const [path, atTime, text] = [pathIn(from, key), fact.atTime, fact.slikText];
      staged.push({ kind: "message", key, path, line: 0, atTime, text, to: to.toSorted() });
    } else if (fact.type === "slikRelatesTo") {
      const message = keyIn(keys, fact.slikId);
      const key = { message, relation: fact.relation, target: keyIn(keys, fact.toSlikId) };
      staged.push({
        kind: "relation",
        key,
        path: pathIn(from, message),
        line: 0,
        atTime: fact.atTime,
      });
    } else if (fact.type === "slikSeen") {
      const key = { message: keyIn(keys, fact.slikId), reader: fact.seenByAgent };
      const line = lineIn(from, String(fact.slikId));
      staged.push({ kind: "seen", key, path: from.inbox, line, atTime: fact.atTime });
    }
  }
  return staged;
};
