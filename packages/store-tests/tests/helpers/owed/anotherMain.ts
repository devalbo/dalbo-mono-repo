// Another dalbo of the scenarios of what every store owes, a process of its own: opens the store on its argv as a command does, then does what it's told (slice-062d).
import { shownWords } from "dalbo-brands";
import { commanded } from "#tests/helpers/readThenWrite/commanded.ts";
import { openIn } from "#tests/helpers/realStores.ts";
import { onArgv, serves } from "./serves.ts";

const { top, store, author, lockWait } = onArgv(
  process.argv.slice(2).map((word) => shownWords(word)),
);
const opened = await openIn(top, store)(author, lockWait);
await serves(() => Promise.resolve(commanded(opened)));
