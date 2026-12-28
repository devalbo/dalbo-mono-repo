// The other dalbo of slice-033c's cases, a process of its own: opens the store on its argv as a command does, then does what it's told, one thing at a time.
import {
  addNumbered,
  addStarted,
  ALONE,
  type Opened,
} from "#tests/helpers/readThenWrite/numbered.ts";
import { commanded } from "#tests/helpers/readThenWrite/commanded.ts";
import {
  BEGUN,
  counted,
  countOf,
  DONE,
  READY,
  refused,
  STARTED_AT_ONCE,
  type Told,
} from "#tests/helpers/readThenWrite/told.ts";
import { type ShownWords, shownWords } from "dalbo-brands";
import { agentSchema, filePathSchema } from "dalbo-facts";
import { idOf, sharedStoreSchema, sliceAddedFact, waitOf } from "dalbo-facts/shared-test";
import { openIn } from "#tests/helpers/realStores.ts";

const [top, kind, by, ms] = process.argv.slice(2);
const author = agentSchema.parse(by);
const store = sharedStoreSchema.exclude(["memory"]).parse(kind);

type Reading = Parameters<Opened["readOnly"]>[0];
const counting = async (opened: Opened, begins: Reading["begins"]): Promise<ShownWords> => {
  const { rows } = await opened.readOnly({
    begins,
    first: () => Promise.resolve(null),
    kinds: ["sliceAdded"],
  });
  return counted(countOf(rows.list("sliceAdded")));
};

type Doing = (opened: Opened) => Promise<ShownWords>;
const DOES: Readonly<Record<Told, Doing>> = {
  read: (opened) => counting(opened, "now"),
  look: (opened) => counting(opened, "after-the-write-under-way"),
  add: async (opened) => {
    await addNumbered(opened, ALONE);
    return DONE;
  },
  start: async (opened) => {
    for (const start of Array.from({ length: STARTED_AT_ONCE }, () => addStarted)) {
      await start(opened);
    }
    return DONE;
  },
  keep: async (opened) => {
    const fact = sliceAddedFact({ sliceName: "kept", atTime: "2020-01-01T00:00:00.000Z" });
    await opened.keep([{ id: idOf(fact, author), author, fact }]);
    return DONE;
  },
  "nothing-to-write": async (opened) => {
    await opened.readThenWrite({
      begins: "now",
      first: () => Promise.resolve(null),
      kinds: ["sliceAdded"],
      before: () => Promise.resolve({ is: "done", answer: null }),
      decide: () => Promise.reject(new Error("it was done, and was asked to decide")),
    });
    return DONE;
  },
};

/** Said once it's handed over: SQLite's wait stops this process, and what it had still to send. */
const say = (words: ShownWords): Promise<void> =>
  new Promise((resolve) => {
    process.send?.(words, () => {
      resolve();
    });
  });

const serve = async (opened: Opened, doing: Doing): Promise<void> => {
  await say(BEGUN);
  try {
    const how = await doing(opened);
    await say(how);
  } catch (error) {
    await say(
      error instanceof Error ? refused(error) : shownWords("refused by what isn't an error"),
    );
  }
};

/** Opens the store and listens, till the test that started it lets go. */
const listening = async (): Promise<void> => {
  const inFolder = await openIn(filePathSchema.parse(top), store)(author, waitOf(Number(ms)));
  const opened = commanded(inFolder);
  process.once("disconnect", () => {
    // Evolu keeps a process alive 3 s more, and nothing here is kept: a scratch store, deleted with the test.
    process.exit(0);
  });
  process.on("message", (raw) => {
    const does = Object.entries(DOES).find(([name]) => name === raw);
    if (does === undefined) throw new Error(`told ${JSON.stringify(raw)}, which it doesn't do`);
    void serve(opened, does[1]);
  });
  await say(READY);
};
await listening();
