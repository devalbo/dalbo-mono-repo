import { type FilePath, filePathSchema } from "dalbo-facts";
import type { z } from "zod";
import type { KilledReport } from "#src/recording/trouble/killed/killed.contract.ts";
import {
  type Report,
  reportSchema,
  workedSchema,
} from "#src/recording/trouble/trouble.contract.ts";

/** Reports as a command in trouble leaves them, made up for a test (slice-033d). */

type Written = z.input<typeof reportSchema>;
type Waited = Written["waits"][number];

const AT = "2026-12-27T21:00:00.000Z";

/** What a command that was kept waiting had of the computer. */
export const WORKED = workedSchema.parse({
  mostly: "kept-waiting",
  processorMs: 1200,
  inProgramsMs: 0,
  mostMemoryMb: 412,
  waitsForMemory: 3,
});

/** A `label` of cl-vk7's, refused the folder's lock, and nobody seen. */
const REFUSED: Written = {
  at: AT,
  firstToldAt: null,
  process: 4712,
  clanker: "cl-vk7",
  command: "label",
  dalbo: "0".repeat(40),
  ended: true,
  troubles: [{ is: "lock-refused", lock: "folder" }],
  tookMs: 10_120,
  waits: [{ lock: "folder", waitedMs: 10_020, seen: [] }],
  holds: [],
  outside: [],
  outsideInNoStepMs: 0,
  computer: { load: 12.5, cores: 14, diskWriteMs: 5 },
};

export const reportWith = (over: Partial<Written>): Report =>
  reportSchema.parse({ ...REFUSED, ...over });

/** A clanker, and the command it was seen to hold by. */
export type Holding = readonly [Written["clanker"], Written["command"]];

/** A wait of `waitedMs` for `lock`, each of `holders` seen in it once. */
export const waitOn = (
  lock: Waited["lock"],
  waitedMs: Waited["waitedMs"],
  holders: readonly Holding[],
): Waited => ({
  lock,
  waitedMs,
  seen: holders.map(([clanker, command], at) => ({
    beside: lock,
    holder: { process: 5000 + at, clanker, command, since: AT },
    seenForMs: 200,
  })),
});

/** A trouble as a report has it, before it is read. */
export type TroubleWritten = Written["troubles"][number];

/** Each report in a file of its own, `a.json` the first; null for one that couldn't be read. */
export const filed = <T extends Report | KilledReport>(
  reports: readonly (T | null)[],
): ReadonlyMap<FilePath, T | null> =>
  new Map(
    reports.map((report, at) => [
      filePathSchema.parse(`/stores/trouble/${String.fromCodePoint(97 + at)}.json`),
      report,
    ]),
  );

/** Refused the folder's lock, `holders` seen in the wait, one report for each list of them. */
export const refusedBy = (...waits: readonly (readonly Holding[])[]): readonly Report[] =>
  waits.map((holders) => reportWith({ waits: [waitOn("folder", 10_000, holders)] }));
