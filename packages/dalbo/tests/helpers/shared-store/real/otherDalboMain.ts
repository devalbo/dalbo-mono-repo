// The other dalbo of the shared store test (slice-031a), a process of its own: opens the store given
// on its argv as a command does, then does what it's told (`servingOther.ts`). Run by `otherDalbo.ts`.
import { openIn } from "./realStores.ts";
import { servingOther } from "../servingOther.ts";
import { sharedStoreSchema } from "../sharedStore.contract.ts";

const [top = "", store] = process.argv.slice(2);
await servingOther(openIn(top, sharedStoreSchema.exclude(["memory"]).parse(store)));
