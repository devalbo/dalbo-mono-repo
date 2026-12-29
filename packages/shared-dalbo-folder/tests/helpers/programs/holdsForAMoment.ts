import { writeSync } from "node:fs";
import { folderPathSchema } from "#src/node/places.ts";
import { onThisProcess } from "#src/node/onThisProcess.ts";
import { CHECKED } from "#tests/helpers/cases/actingSchema.ts";
import { asking } from "#tests/helpers/asking.ts";

/** A suite that has its workers for a moment, and says which, from when and till when: less than it had them for, never more (slice-031h6). */
const [home] = process.argv.slice(2);
const shared = onThisProcess({ home: folderPathSchema.parse(home), checked: CHECKED });
shared.suiteStarting(asking({ least: 1, most: 3 }));
const from = Date.now();
const its = shared
  .runningChecks()
  .flatMap(({ suites }) => suites)
  .filter(({ suite }) => suite.pid === process.pid)
  .flatMap(({ workers }) => workers.map(({ worker }) => worker));
setTimeout(() => {
  writeSync(1, JSON.stringify({ its, from, till: Date.now() }));
}, 120);
