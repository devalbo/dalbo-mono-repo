import { writeSync } from "node:fs";
import { z } from "zod";
import { onThisProcess } from "#src/node/onThisProcess.ts";
import { needsOnNode } from "#src/node/onNode.ts";
import { folderPathSchema } from "#src/node/places.ts";
import { openSharedDalboFolder } from "#src/open/openShared.ts";
import type { FolderNeeds } from "#src/open/needs.ts";
import type { SharedDalboFolder } from "#src/sharedDalboFolder.contract.ts";
import { type Act, actingSchema, CHECKED } from "./actingSchema.ts";
import type { Had } from "./acting.ts";
import { asks, CHECK, progress } from "./processes.ts";
import { having, runOf, upTo } from "#tests/helpers/rows.ts";
import { suiteSchema } from "#src/sharedRecord.contract.ts";

/**
 * A real process that does what it's given, one act after another, and says each with its time, for cl-rp1's cases of
 * slice-031h2 marked P. Every process here has 14 cores, so 13 workers in all, whatever the computer has, but where it's told.
 */

const { home, acts, looksEveryMs, cores } = actingSchema.parse(JSON.parse(process.argv[2] ?? ""));
const CELL = new Int32Array(new SharedArrayBuffer(4));
const [first] = acts;
if (first?.does === "opens-at") Atomics.wait(CELL, 0, 0, Math.max(0, first.at - Date.now()));
const onNode = needsOnNode({ home: folderPathSchema.parse(home), checked: CHECKED });
/** Whether it stops, as the system would stop it, in the middle of its next change. */
const next = { stopsInside: false };
const needs: FolderNeeds = {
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
const FINISHED = suiteSchema.shape.ended.unwrap().parse("finished");
const stopHere = () => {
  process.kill(process.pid, "SIGSTOP");
};
const say = (what: Act["does"], had: Had) => {
  writeSync(1, `${JSON.stringify({ what, had, at: Date.now() })}\n`);
};

const shared: SharedDalboFolder = openSharedDalboFolder(needs);
const loadedSchema = z.object({
  onThisProcess: z.custom<typeof onThisProcess>((given) => typeof given === "function"),
});
/** The package loaded a second time, as a module of its own. */
const again = async (asked: Parameters<typeof asks>[0]) => {
  const second = new URL("../../../src/node/onThisProcess.ts?again", import.meta.url).href;
  const other = loadedSchema.parse(await import(second));
  const given = { home: folderPathSchema.parse(home), checked: CHECKED };
  return [onThisProcess, other.onThisProcess].map((opens) =>
    opens(given).suiteStarting(asks(asked)),
  );
};
const everyMethod = () => {
  shared.progressed(progress(1, "tests/a.test.ts"));
  shared.runningChecks();
  shared.lastChange();
  shared.viewBesideRecord();
  shared.workersInAll();
};
type Before = ReturnType<typeof having> | null;
/** One change of four things: a suite's run, the suite, its 13 workers, and the end of the one before. */
const changedAfter = (before: Before): Before => {
  const another = having(runOf(), upTo(13));
  const [its] = another.suites;
  const ended = [before?.suites[0]?.suite.id ?? [], before?.run.id ?? []].flat();
  needs.record.atOnce(() => ({
    changes: {
      run: another.run,
      ...its,
      ended: ended.map((id) => ({ id, how: FINISHED, exitCode: null })),
    },
    answer: null,
  }));
  return another;
};
const holds = (many: Extract<Act, { readonly does: "holds" }>["many"]) => {
  for (const id of upTo(many).map(() => needs.newId.suite())) needs.life.hold(id);
  return many;
};
/** What goes on till the process is killed: its loop never turns again. */
const onAndOn = (act: Act) => {
  const last = new Map<"change", Before>();
  while (act.does === "spins") Atomics.wait(CELL, 0, 0, 1000);
  while (act.does === "looks-on") needs.life.living();
  while (act.does === "changes-on") last.set("change", changedAfter(last.get("change") ?? null));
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
  if (act.does === "asks-twice") return again(act.asked);
  if (act.does === "holds") return holds(act.many);
  does(act);
  return null;
};
for (const act of acts) {
  say(act.does, "begins");
  say(act.does, await done(act));
}
