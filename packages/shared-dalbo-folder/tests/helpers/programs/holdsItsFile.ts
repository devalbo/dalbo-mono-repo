import { writeSync } from "node:fs";
import { lifeInFiles } from "#src/node/life.ts";
import { folderPathSchema, placesIn } from "#src/node/places.ts";
import { suiteIdSchema } from "#src/sharedRecord.contract.ts";

/** A process that holds the file of the suite it's given, says so, and stays till it's killed: a gentler signal is no matter to it (slice-031h2). Run with `--expose-gc`. */
const [home, id] = process.argv.slice(2);
lifeInFiles(placesIn(folderPathSchema.parse(home)), process.pid, () => {}).hold(
  suiteIdSchema.parse(id),
);
process.on("SIGTERM", () => {});
// Nothing here keeps what it held with: it's to be held still once that would have been collected.
globalThis.gc?.();
setImmediate(() => {
  globalThis.gc?.();
  writeSync(1, "held");
});
setInterval(() => {}, 1000);
