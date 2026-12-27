// The other dalbo of the shared store test, a process of its own: opens the SQLite store in the folder given on its
// argv, then does what it's told (`servingOther`). Run by `storage.ts`.
import { filePathSchema } from "dalbo-facts";
import { servingOther } from "dalbo-facts/shared-test";
import { openIn } from "./storage.ts";

const [folder] = process.argv.slice(2);
await servingOther(openIn(filePathSchema.parse(folder)));
