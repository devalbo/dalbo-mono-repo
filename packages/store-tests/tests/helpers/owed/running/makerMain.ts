// Another dalbo that makes the store on its argv, as `init` does, and opens it, both once it's told to do something: said ready before either (slice-062d).
import { shownWords } from "dalbo-brands";
import { HOLDS } from "dalbo-facts/shared-test";
import { isSeen } from "#tests/helpers/owed/files.ts";
import { commanded } from "#tests/helpers/readThenWrite/commanded.ts";
import { madeIn, openIn } from "#tests/helpers/realStores.ts";
import { onArgv, say, serves } from "./serves.ts";

const { top, store, author, lockWait } = onArgv(
  process.argv.slice(2).map((word) => shownWords(word)),
);
await serves(async () => {
  await madeIn(top, store, author);
  // Not of one that has nothing on the disk yet, as the JSON store hasn't: its first write is the making of it.
  if (HOLDS[store].some((each) => isSeen(top, each)))
    await say({ is: "made", does: null, why: shownWords("") });
  const opened = await openIn(top, store)(author, lockWait);
  return commanded(opened);
});
