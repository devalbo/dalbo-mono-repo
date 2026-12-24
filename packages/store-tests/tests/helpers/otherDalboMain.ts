// The other dalbo of the shared store test (slice-031a), a process of its own: opens the store given
// on its argv as a command does, then does what it's told (`servingOther.ts`). Run by `otherDalbo.ts`.
import { filePathSchema } from "dalbo-facts";
import { openIn } from "./realStores.ts";
import { servingOther, sharedStoreSchema } from "dalbo-facts/shared-test";

const [top, store] = process.argv.slice(2);
await servingOther(
  openIn(filePathSchema.parse(top), sharedStoreSchema.exclude(["memory"]).parse(store)),
);
