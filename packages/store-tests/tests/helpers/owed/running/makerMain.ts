// Another dalbo that makes the store on its argv, as `init` does, and opens it, both once it's told to do something: said ready before either (slice-062d).
import { shownWords } from "dalbo-brands";
import { commanded } from "#tests/helpers/readThenWrite/commanded.ts";
import { madeIn, openIn } from "#tests/helpers/realStores.ts";
import { onArgv, serves } from "./serves.ts";

const { top, store, author, lockWait } = onArgv(
  process.argv.slice(2).map((word) => shownWords(word)),
);
await serves(async () => {
  await madeIn(top, store, author);
  const opened = await openIn(top, store)(author, lockWait);
  return commanded(opened);
});
