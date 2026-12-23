import { type Agent, agentSchema } from "../../../src/facts/sliceSchema.ts";
import { measureValueSchema } from "../../../src/facts/kinds/brands.ts";
import type { DalboFacts } from "../../../src/facts/schema.ts";
import type { DisposableStore } from "../../../src/facts/store.ts";
import { idOf } from "../idOf.ts";
import { waitOf } from "../locks/memoryLock.ts";
import { sliceAddedFact } from "../sliceFacts.ts";
import { type FromOther, type ToOther, toOtherSchema } from "./otherMessages.ts";
import { errorNameSchema, type OtherEnded, type SharedStorage } from "./sharedStore.contract.ts";

/** Said once it's handed over: SQLite's wait stops this process, and what it had still to send. */
const say = (words: FromOther): Promise<void> =>
  new Promise((resolve) => {
    process.send?.(words, () => {
      resolve();
    });
  });

/** What's done for each thing it's told, over a store opened by `author`. */
const doingOver = (
  opened: DisposableStore<DalboFacts>,
  author: Agent,
): Readonly<Record<Exclude<ToOther, "close">, () => Promise<OtherEnded>>> => {
  let put = 0;
  /** A slice of its own, never one it has put before. */
  const another = () => {
    put += 1;
    return sliceAddedFact({ sliceName: `put by ${String(author)}, ${String(put)}` });
  };
  return {
    write: async () => {
      await opened.write([another()]);
      return { is: "done" };
    },
    keep: async () => {
      const fact = another();
      await opened.keep([{ id: idOf(fact, author), author, fact }]);
      return { is: "done" };
    },
    list: async () => ({
      is: "listed",
      count: measureValueSchema.parse((await opened.list("sliceAdded")).length),
    }),
  };
};

/**
 * What another dalbo does, in a process of its own (slice-031a): opens its store, its author and its wait the last two
 * words on its argv, then does what it's told, one thing at a time, saying each begun before it's tried and then how it
 * ended. Told to close, or its parent gone, however that went, it closes and exits. Run by `otherProcess.ts`.
 */
export const servingOther = async (open: SharedStorage["open"]): Promise<void> => {
  const [rawAuthor, ms] = process.argv.slice(-2);
  const author = agentSchema.parse(rawAuthor);
  // Its parent gone, there's nobody to tell and nothing to keep: a scratch store, deleted with the test.
  process.once("disconnect", () => {
    process.exit(0);
  });
  const opened = await open(author, waitOf(Number(ms)));
  const doing = doingOver(opened, author);

  const did = async (what: ToOther): Promise<void> => {
    if (what === "close") {
      await opened[Symbol.asyncDispose]();
      // Evolu keeps a process alive 3 s more.
      process.exit(0);
    }
    await say({ is: "begun" });
    const how = await doing[what]().catch((error: unknown): OtherEnded => ({
      is: "refused",
      error: errorNameSchema.parse(error instanceof Error ? error.constructor.name : typeof error),
    }));
    await say({ is: "ended", how });
  };

  process.on("message", (raw) => {
    void did(toOtherSchema.parse(raw));
  });
  await say({ is: "ready" });
};
