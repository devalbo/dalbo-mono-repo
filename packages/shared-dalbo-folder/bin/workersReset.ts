import { homedir } from "node:os";
import { writeSync } from "node:fs";
import { folderPathSchema } from "#src/node/places.ts";
import { BUSY_AFTER_MS, resetUnder } from "#src/reset/command.ts";

/** `pnpm workers:reset` (slice-031h6): this computer's record of who has which workers, put right where it's broken. */

const { lines, exit } = await resetUnder(folderPathSchema.parse(homedir()), BUSY_AFTER_MS);
for (const line of lines) writeSync(1, `${line}\n`);
// One that gave up on a busy record is waiting for it still: it's ended here.
process.exit(exit);
