import { agentSchema } from "#src/sliceSchema.ts";
import { waitOf } from "#shared-test/locks/memoryLock.ts";
import { doingOver, refusedBy } from "./doing.ts";
import { type FromOther, type ToOther, toOtherSchema } from "./otherMessages.ts";
import type { SharedStorage } from "./sharedStore.contract.ts";

/** Said once it's handed over: SQLite's wait stops this process, and what it had still to send. */
const say = (words: FromOther): Promise<void> =>
  new Promise((resolve) => {
    process.send?.(words, () => {
      resolve();
    });
  });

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
    const how = await doing[what]().catch(refusedBy);
    await say({ is: "ended", how });
  };

  process.on("message", (raw) => {
    void did(toOtherSchema.parse(raw));
  });
  await say({ is: "ready" });
};
