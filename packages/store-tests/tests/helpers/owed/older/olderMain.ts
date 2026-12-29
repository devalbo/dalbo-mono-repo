// An older dalbo: it makes the store on its argv, writes what's named there, and ends (slice-062d). A process of its own, since Evolu keeps to the tables a
// database was first opened with in a process, and this dalbo's would not be made there.
import { shownWords } from "dalbo-brands";
import { filePathSchema, heldStoreSchema } from "dalbo-facts";
import { leavesStore } from "./leaves.ts";
import { leftCalled } from "./rows.ts";

const [top, store, left] = process.argv.slice(2).map((word) => shownWords(word));
await leavesStore(filePathSchema.parse(top), heldStoreSchema.parse(store), leftCalled(left));
// Evolu keeps a process alive 3 s more, once its store is closed.
process.exit(0);
