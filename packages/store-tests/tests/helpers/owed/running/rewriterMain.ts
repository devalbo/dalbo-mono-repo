// Another dalbo that writes the old rows of the store on its argv again, once it's told to: said ready before (slice-062d).
import { shownWords } from "dalbo-brands";
import { sharedStoreSchema } from "dalbo-facts/shared-test";
import { commanded } from "#tests/helpers/readThenWrite/commanded.ts";
import { openIn } from "#tests/helpers/realStores.ts";
import { rewroteOld } from "#tests/helpers/owed/older/older.ts";
import { onArgv, serves } from "./serves.ts";

const { top, store, author, lockWait } = onArgv(
  process.argv.slice(2).map((word) => shownWords(word)),
);
const held = sharedStoreSchema.extract(["sqlite", "evolu", "jsonl-fs"]).parse(store);
await serves(async () => {
  await rewroteOld(top, held);
  const opened = await openIn(top, store)(author, lockWait);
  return commanded(opened);
});
