import { type DalboFacts, FACT_TYPES, type HeldStore, JSONL_FS } from "dalbo-facts";
import { type FactIn, type MadeAgain, severalWhole, type ToFill } from "dalbo-store-combined";
import type { StoreChoice, WholeAsked } from "#src/adapters/folderPorts.ts";
import type { Facts } from "#src/adapters/ports.ts";
import { ANY_FACT } from "#src/facts/anyFact.ts";
import type { JudgedStore } from "#src/facts/layout/version.ts";

/** A folder's stores as they're made whole together (slice-062h, Design 2): each opened alone, and a lost one made again its own way. */

/** A stored row's fact again, of dalbo's own kinds. */
export const factIn: FactIn<DalboFacts> = ({
  type,
  fact: { id: _id, author: _author, ...fields },
}) => ANY_FACT.parse({ type, ...fields });

/** What each is made whole by. */
type By = Pick<Facts, "open" | "fillSqlite" | "makeJson">;
type Again = MadeAgain<DalboFacts>;
type Opens = Again["opened"];

const nowhereElse = (): Promise<void> => Promise.resolve();

/** SQLite's file filled apart, Evolu's folder made as it's opened, and the JSON store's there even with no fact to fill it with. */
const againBy = (
  facts: By,
  { judged, author }: WholeAsked,
  openedIn: (folder: JudgedStore) => Opens,
): Readonly<Record<HeldStore, () => Promise<Again>>> => ({
  sqlite: async () => {
    const { store, done } = await facts.fillSqlite(judged.folder, author);
    return { opened: openedIn(store), placed: done, isApart: true };
  },
  evolu: () => Promise.resolve({ opened: openedIn(judged), placed: nowhereElse, isApart: false }),
  [JSONL_FS]: () =>
    Promise.resolve({
      opened: openedIn(judged),
      placed: async () => {
        await facts.makeJson(judged);
      },
      isApart: false,
    }),
});

const toFill = (facts: By, asked: WholeAsked, kind: HeldStore): ToFill<DalboFacts> => {
  const { judged, missing, tooBig, author, relay, held, stillCurrent } = asked;
  const choice: StoreChoice = { kind, author, relay, held, stillCurrent };
  const openedIn = (at: JudgedStore) => () => facts.open(at, choice);
  return {
    store: kind,
    // Each author's facts are in a database of their own there.
    copiedBy: kind === "evolu" ? "its-author" : "anybody",
    neverTakes: new Set(tooBig.filter(({ store }) => store === kind).map(({ id }) => id)),
    opened: openedIn(judged),
    lost: missing.includes(kind) ? againBy(facts, asked, openedIn)[kind] : null,
  };
};

/** `facts` with its stores made whole together, over whatever opens each. */
export const wholeBy =
  (facts: By & Pick<Facts, "writeNotesIn">): Facts["wholeOf"] =>
  (asked) => {
    const { judged, isNotTheStores } = asked;
    const { notes } = facts.writeNotesIn(judged.folder);
    return severalWhole<DalboFacts>(
      judged.holds.map((kind) => toFill(facts, asked, kind)),
      { kinds: FACT_TYPES, factIn, notes, isNotTheStores },
    );
  };
