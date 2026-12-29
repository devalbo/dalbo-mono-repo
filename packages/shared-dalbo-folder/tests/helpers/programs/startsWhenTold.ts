import { writeSync } from "node:fs";
import { folderPathSchema } from "#src/node/places.ts";
import { onThisProcess } from "#src/node/onThisProcess.ts";
import { CHECKED } from "#tests/helpers/cases/actingSchema.ts";
import { asking } from "#tests/helpers/asking.ts";

/** A process that has the record open from now, and starts its suite once it's told, by `SIGUSR2` (slice-031h6). */
const [home] = process.argv.slice(2);
const shared = onThisProcess({ home: folderPathSchema.parse(home), checked: CHECKED });
shared.runningChecks();
process.on("SIGUSR2", () => {
  writeSync(1, `${shared.suiteStarting(asking({ least: 1, most: 2 }))} `);
});
writeSync(1, "open ");
setInterval(() => {}, 1000);
