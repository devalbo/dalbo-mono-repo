import { type Holder, holderSchema } from "dalbo-facts";
import { type Note, noteSchema } from "dalbo-store-interface";
import type { z } from "zod";
import {
  type KilledReport,
  killedReportSchema,
} from "#src/recording/trouble/killed/killed.contract.ts";

/** What a killed `slice add` of cl-a's leaves, made up for a test (slice-062g, Design 10). */

export const DALBO = "6aed73c1394adde261e31c73e397e38067268b0b";
const SINCE = "2026-12-29T16:19:00.000Z";

export const holderWith = (over: Partial<z.input<typeof holderSchema>>): Holder =>
  holderSchema.parse({
    process: 4242,
    clanker: "cl-a",
    command: "slice add",
    since: SINCE,
    ...over,
  });

const ROW = { type: "sliceAdded", id: "q1ZhQ92xAbCdEfGhIjKlMn", author: "cl-a" };

/** Its write's own note, a tenth of a second after it had the lock. */
export const goingWith = (over: Partial<z.input<typeof noteSchema>>): Note =>
  noteSchema.parse({
    format: 1,
    name: "20261229t161900100-3f9ab2c1",
    command: "slice add",
    by: "cl-a",
    at: "2026-12-29T16:19:00.100Z",
    process: 4242,
    dalbo: DALBO,
    is: "going",
    rows: [ROW, { ...ROW, type: "commandRan" }, { ...ROW, type: "commandRan" }],
    into: ["jsonl-fs", "sqlite"],
    ...over,
  });

export const killedWith = (over: Partial<z.input<typeof killedReportSchema>>): KilledReport =>
  killedReportSchema.parse({
    is: "killed",
    process: 4242,
    clanker: "cl-a",
    command: "slice add",
    locks: [{ lock: "folder", since: SINCE }],
    writing: null,
    found: {
      at: "2026-12-29T16:20:00.000Z",
      process: 4243,
      clanker: null,
      command: "poll",
      dalbo: DALBO,
    },
    inWords: "cl-a's `slice add` ended with the folder's lock",
    ...over,
  });

export const HOLDER = holderWith({});
export const GOING = goingWith({});
export const KILLED = killedWith({});
