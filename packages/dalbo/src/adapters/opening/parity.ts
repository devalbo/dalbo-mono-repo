import {
  type Combining,
  devParityStore,
  type LastStore,
  type Noting,
  type ParityParts,
} from "dalbo-store-combined";
import type { TogetherChosen } from "#src/adapters/folderPorts.ts";
import type { JudgedStore } from "#src/facts/layout/version.ts";
import { noteFileOf } from "#src/adapters/node/kept/unfinishedNotes.ts";
import { factIn, wholeBy } from "#src/adapters/opening/whole.ts";
import { storesBy } from "#src/adapters/opening/storesOf.ts";
import type { WriteNotes } from "#src/adapters/opening/writeNotes.ts";
import type { Facts, FactsApart } from "#src/adapters/ports.ts";
import { type DalboFacts, FACT_TYPES, JSONL_FS } from "dalbo-facts";
import { ConfigInvalid } from "#src/workspace/workspaceConfig.ts";

/** The workspace's own refusal, which the JSON store meets as it reads what its pages are to have (slice-043). */
const isNotTheStores = (thrown: Error): boolean => thrown instanceof ConfigInvalid;

/** How each write through them is noted, of dalbo's own kinds (slice-062g). */
const notingOf = (
  { notes, begun, settledBy }: WriteNotes,
  { author: by, met }: Pick<TogetherChosen, "author" | "met">,
): Noting<DalboFacts> => ({
  notes,
  begun,
  fileOf: noteFileOf,
  by,
  settled: settledBy(by),
  kinds: FACT_TYPES,
  factIn,
  met,
});

/** The stores opened. */
interface Opened extends Omit<ParityParts<DalboFacts>, "last"> {
  readonly evolu: LastStore<DalboFacts>["store"] | null;
}

/** What they were opened by. */
interface OpenedBy extends Pick<Combining<DalboFacts>, "stillCurrent"> {
  readonly facts: FactsApart;
  readonly judged: JudgedStore;
  readonly choice: TogetherChosen;
}

/** They as one, said in the config's order. Evolu keeps each author's facts in a database of their own, so only they can copy one into it. */
const togetherOf = (
  { evolu, ...first }: Opened,
  { facts, judged, choice, stillCurrent }: OpenedBy,
) =>
  devParityStore(
    { ...first, last: evolu && { store: evolu, copiedBy: "its-author" } },
    {
      order: judged.holds,
      isNotTheStores,
      locked: facts.lockedIn(judged.folder, choice.held),
      stillCurrent,
      noting: notingOf(facts.writeNotesIn(judged.folder), choice),
    },
  );

/**
 * `facts` with `parity` opened over them (slice-002a2, Design 1), as `DevParityStore` over the
 * stores the judged config holds, two or three (slice-003a3, Design 5): the JSON store, at the root
 * judged, under the hold given; SQLite, for its held write (`openSqlite`, slice-003a1); Evolu, as
 * `openEvolu` gives it, every author's database read together (slice-030), with no lock of its own:
 * the order here is the lock's (slice-033, C1). Opened over `facts` rather than inside it, so `DALBO_TIMINGS` times each store apart,
 * and the tests' stores in memory make parity the same way.
 */
export const parityOver = (facts: FactsApart): Facts => ({
  ...facts,
  wholeOf: wholeBy(facts),
  storesOf: storesBy(facts),
  open: async (judged, choice) => {
    if (choice.kind !== "parity") {
      return facts.open(judged, choice);
    }
    const { holds } = judged;
    // One that fails to open closes those opened before it, in the reverse of opening (slice-033).
    await using opened = new AsyncDisposableStack();
    // SQLite first: opening the JSON store replays a stopped write's journal, and Evolu's brings its tables up, so a dalbo that
    // its list refuses would have written already (slice-062, Design 3).
    const sqlite = holds.includes("sqlite")
      ? opened.use(await facts.openSqlite(judged, choice.author))
      : null;
    // Asked under the folder's lock, before a journal is replayed, and before each write: the config, then the list of the file that's open (Design 4).
    const stillCurrent = async (): Promise<void> => {
      await choice.stillCurrent();
      await sqlite?.stillItsList();
    };
    const openJson = async () => {
      if (!holds.includes(JSONL_FS)) return null;
      const store = await facts.openJson(judged, { ...choice, stillCurrent });
      return opened.use(store);
    };
    const json = await openJson();
    const evolu = holds.includes("evolu")
      ? opened.use(await facts.openEvolu(judged, choice))
      : null;
    // All open: they're the parity store's to close now.
    opened.move();
    const by = { facts, judged, choice, stillCurrent };
    return togetherOf({ heldOpen: sqlite, takenBack: json, evolu }, by);
  },
});
