import { writeSync } from "node:fs";
import { needsOnNode } from "#src/node/onNode.ts";
import { openSharedDalboFolder } from "#src/open/openShared.ts";
import type { SharedDalboFolder, SharedFolderNeeds } from "#src/sharedDalboFolder.contract.ts";
import { type Act, actingSchema, CHECKED, type Had } from "./actingSchema.ts";
import { askedTwice } from "./askedTwice.ts";
import { type Before, changedAfter } from "./changesOn.ts";
import { asks, CHECK, progress } from "./processes.ts";

/**
 * A real process that does what it's given, one act after another, and says each with its time, for cl-rp1's cases of
 * slice-031h2 marked P. Every process here has 14 cores, so 13 workers in all, whatever the computer has, but where it's told.
 */

const { home, acts, looksEveryMs, cores } = actingSchema.parse(JSON.parse(process.argv[2] ?? ""));
const CELL = new Int32Array(new SharedArrayBuffer(4));
const [first] = acts;
if (first?.does === "opens-at") Atomics.wait(CELL, 0, 0, Math.max(0, first.at - Date.now()));
const onNode = needsOnNode({ home, checked: CHECKED });
/** Whether it stops, as the system would stop it, in the middle of its next change. */
const next = { stopsInside: false };
const needs: SharedFolderNeeds = {
  ...onNode,
  record: {
    ...onNode.record,
    atOnce: (work) =>
      onNode.record.atOnce((now) => {
        if (next.stopsInside) stopHere();
        return work(now);
      }),
  },
  cores: () => cores,
  // A look a second takes two minutes to end one that's abandoned: here its looks are as many, and nearer together.
  pause:
    looksEveryMs === null
      ? onNode.pause
      : () => {
          Atomics.wait(CELL, 0, 0, looksEveryMs);
        },
};
const stopHere = () => {
  process.kill(process.pid, "SIGSTOP");
};
const say = (what: Act["does"], had: Had) => {
  writeSync(1, `${JSON.stringify({ what, had, at: Date.now() })}\n`);
};

const shared: SharedDalboFolder = openSharedDalboFolder(needs);
const everyMethod = () => {
  shared.progressed(progress(1, "tests/a.test.ts"));
  shared.runningChecks();
  shared.lastChange();
  shared.viewBesideRecord();
  shared.workersInAll();
};
const holds = (many: Extract<Act, { readonly does: "holds" }>["many"]) => {
  for (const id of Array.from({ length: many }, () => needs.newId.suite())) needs.life.hold(id);
  return many;
};
/** What goes on till the process is killed: its loop never turns again. */
const onAndOn = (act: Act) => {
  const last = new Map<"change", Before>();
  while (act.does === "spins") Atomics.wait(CELL, 0, 0, 1000);
  while (act.does === "looks-on") needs.life.living();
  while (act.does === "changes-on")
    last.set("change", changedAfter(needs, last.get("change") ?? null));
};
const does = (act: Act) => {
  if (act.does === "stops-inside-next") next.stopsInside = true;
  if (act.does === "every-method") everyMethod();
  if (act.does === "collects") globalThis.gc?.();
  if (act.does === "waits") Atomics.wait(CELL, 0, 0, act.ms);
  if (act.does === "stays") setInterval(() => {}, 1000);
  onAndOn(act);
};
const done = (act: Act): Had | Promise<Had> => {
  if (act.does === "runs") return shared.checkRunStarting(CHECK);
  if (act.does === "asks") return shared.suiteStarting(asks(act.asked));
  if (act.does === "asks-twice") return askedTwice(home, act.asked);
  if (act.does === "holds") return holds(act.many);
  does(act);
  return null;
};
for (const act of acts) {
  say(act.does, "begins");
  const came = await done(act);
  say(act.does, came);
}
