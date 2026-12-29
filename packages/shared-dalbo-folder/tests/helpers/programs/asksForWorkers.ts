import { writeSync } from "node:fs";
import { z } from "zod";
import { onThisProcess } from "#src/node/onThisProcess.ts";
import { folderPathSchema } from "#src/node/places.ts";
import { checkRunSchema } from "#src/sharedRecord.contract.ts";
import { asking } from "#tests/helpers/asking.ts";

/** A process whose suite asks for workers under the home it's given, says how many it has, and does what it's told then (slice-031h2). */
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
const starts = () => {
  writeSync(1, `${shared.suiteStarting(asking({ least: 1 }))} `);
};
const stays = () => void setInterval(() => {}, 1000);

const THEN = {
  ends: starts,
  stays: () => {
    starts();
    stays();
  },
  /** It has the record open from now, and starts its suite once `SIGUSR2` tells it to (slice-031h6). */
  "waits-to-start": () => {
    shared.runningChecks();
    process.on("SIGUSR2", () => {
      writeSync(1, `${shared.suiteStarting(asking({ least: 1, most: 2 }))} `);
    });
    writeSync(1, "open ");
    stays();
  },
  /** It has its workers for a moment, and says which, from when and till when: for less than it had them, never more (slice-031h6). */
  "has-a-moment": () => {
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
  },
};
THEN[z.enum(["ends", "stays", "waits-to-start", "has-a-moment"]).parse(then)]();
