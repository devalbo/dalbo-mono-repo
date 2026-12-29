import { type ShownWords, shownWords, shownWordsSchema } from "dalbo-brands";
import { type Agent, agentSchema, type FilePath, filePathSchema, type LockWait } from "dalbo-facts";
import { type RealStore, sharedStoreSchema, waitOf } from "dalbo-facts/shared-test";
import type { Opened } from "#tests/helpers/readThenWrite/numbered.ts";
import { doingOver } from "./doing.ts";
import { type Said, saidInWords, toldFrom } from "./told.ts";

/** What another dalbo's process does, whether it opens a store or makes one (slice-062d). */

/** Which store it's on, and as whom. */
export interface On {
  readonly top: FilePath;
  readonly store: RealStore;
  readonly author: Agent;
  readonly lockWait: LockWait;
}
/** From what its process was started with. */
export const onArgv = (argv: readonly ShownWords[]): On => {
  const [top, store, author, ms] = argv;
  return {
    top: filePathSchema.parse(top),
    store: sharedStoreSchema.exclude(["memory"]).parse(store),
    author: agentSchema.parse(author),
    lockWait: waitOf(Number(ms)),
  };
};

/** Said once it's handed over: SQLite's wait stops this process, and what it had still to send. */
export const say = (said: Said): Promise<void> =>
  new Promise((resolve) => {
    process.send?.(saidInWords(said), () => {
      resolve();
    });
  });

/** Says it's ready, and does what it's told, till the scenario that started it lets go. */
export const serves = async (opens: () => Promise<Opened>): Promise<void> => {
  const does = doingOver(opens, say);
  process.once("disconnect", () => {
    // Evolu keeps a process alive 3 s more, and nothing here is kept: a scratch store, deleted with the test.
    process.exit(0);
  });
  process.on("message", (raw) => {
    void does(toldFrom(shownWordsSchema.parse(raw)));
  });
  await say({ is: "ready", does: null, why: shownWords("") });
};
