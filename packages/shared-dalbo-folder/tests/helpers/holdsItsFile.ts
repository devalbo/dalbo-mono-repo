import { writeSync } from "node:fs";
import { lifeInFiles } from "#src/node/life.ts";
import { folderPathSchema, placesIn } from "#src/node/places.ts";
import { suiteIdSchema } from "#src/sharedRecord.contract.ts";

/** A process that holds the file of the suite it's given, says so, and stays till it's killed: a gentler signal is no matter to it (slice-031h2). */
const [, , home, id] = process.argv;
lifeInFiles(placesIn(folderPathSchema.parse(home)), process.pid, () => {}).hold(
  suiteIdSchema.parse(id),
);
process.on("SIGTERM", () => {});
writeSync(1, "held");
setInterval(() => {}, 1000);
