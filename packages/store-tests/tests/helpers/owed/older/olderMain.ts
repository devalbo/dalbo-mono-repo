// An older dalbo: it makes the store on its argv, writes what it's sent the name of, and ends (slice-062d). A process of its own, since Evolu keeps to the
// tables a database was first opened with in a process, and this dalbo's would not be made there.
import { filePathSchema, heldStoreSchema } from "dalbo-facts";
import { leavesWhatItsSent } from "./leaves.ts";

const [top, store] = process.argv.slice(2);
await leavesWhatItsSent(filePathSchema.parse(top), heldStoreSchema.parse(store));
