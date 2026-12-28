// The other dalbo of the shared store test, a process of its own: opens the Evolu store in the folder given on its
// argv, then does what it's told (`servingOther`). Run by `storage.ts`.
import { filePathSchema } from "dalbo-facts";
import { memoryLock, servingOther } from "dalbo-facts/shared-test";
import { openIn } from "./storage.ts";

const [top] = process.argv.slice(2);
await servingOther(openIn(filePathSchema.parse(top), memoryLock()));
