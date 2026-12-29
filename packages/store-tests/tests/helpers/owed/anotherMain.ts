// Another dalbo of the scenarios of what every store owes, a process of its own: opens the store on its argv as a command does, then does what it's told (slice-062d).
import { shownWords, shownWordsSchema } from "dalbo-brands";
import { agentSchema, filePathSchema } from "dalbo-facts";
import { sharedStoreSchema, waitOf } from "dalbo-facts/shared-test";
import { commanded } from "#tests/helpers/readThenWrite/commanded.ts";
import { openIn } from "#tests/helpers/realStores.ts";
import { doingOver } from "./doing.ts";
import { type Said, saidInWords, toldFrom } from "./told.ts";

const [top, kind, by, ms] = process.argv.slice(2);

/** Said once it's handed over: SQLite's wait stops this process, and what it had still to send. */
const say = (said: Said): Promise<void> =>
  new Promise((resolve) => {
    process.send?.(saidInWords(said), () => {
      resolve();
    });
  });

/** Opens the store and listens, till the scenario that started it lets go. */
const listens = async (): Promise<void> => {
  const store = sharedStoreSchema.exclude(["memory"]).parse(kind);
  const opened = await openIn(filePathSchema.parse(top), store)(
    agentSchema.parse(by),
    waitOf(Number(ms)),
  );
  const does = doingOver(commanded(opened), say);
  process.once("disconnect", () => {
    // Evolu keeps a process alive 3 s more, and nothing here is kept: a scratch store, deleted with the test.
    process.exit(0);
  });
  process.on("message", (raw) => {
    void does(toldFrom(shownWordsSchema.parse(raw)));
  });
  await say({ is: "ready", does: null, why: shownWords("") });
};
await listens();
