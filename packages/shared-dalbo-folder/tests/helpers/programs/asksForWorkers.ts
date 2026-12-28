import { writeSync } from "node:fs";
import { onThisProcess } from "#src/node/onThisProcess.ts";
import { folderPathSchema } from "#src/node/places.ts";
import { checkRunSchema } from "#src/sharedRecord.contract.ts";
import { asking } from "#tests/helpers/asking.ts";

/** A process whose suite asks for workers under the home it's given, says how many it has, and stays, or ends by itself (slice-031h2). */
const [home, then] = process.argv.slice(2);
const shared = onThisProcess({
  home: folderPathSchema.parse(home),
  checked: {
    folder: checkRunSchema.shape.folder.parse("/repo"),
    branch: null,
    commit: null,
    uncommitted: null,
  },
});
const many = shared.suiteStarting(asking({ least: 1 }));
writeSync(1, `${many} `);
if (then === "stays") setInterval(() => {}, 1000);
