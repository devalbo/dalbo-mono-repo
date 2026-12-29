import { randomUUID } from "node:crypto";
import { mkdirSync, rmSync } from "node:fs";
import { newRecordAt } from "#src/node/making/made.ts";
import { folderPathSchema, type Places } from "#src/node/places.ts";
import { asideGone, asideIn, asidesIn, keptAside } from "./copied.ts";
import type { KeptAside, ResetEnded } from "./reset.contract.ts";
import { stoppedBefore } from "./stopped.ts";
import { turnAt } from "./turn.ts";
import { wasWrong } from "./wasWrong.ts";
import { type Resetting, written } from "./written.ts";

/** The computer's record of who has which workers, put right (slice-031h6): copied aside, and the same file written again. */

/** With its turn had. Where nothing was changed, the copy it had made is taken away again, since what it's of is still there. */
const resetNow = async (resetting: Resetting): Promise<ResetEnded> => {
  const { places, now } = resetting;
  const stopped = stoppedBefore(places, now());
  if (stopped !== null) return stopped;
  const made = folderPathSchema.parse(`${places.record}.${randomUUID()}.making`);
  const aside = keptAside(places, now());
  const kept = new Set<KeptAside>();
  const keep = () => {
    kept.add(aside);
  };
  try {
    const was = wasWrong(places, asideIn(places, aside));
    newRecordAt(made, now());
    return await written(resetting, { aside, was, made, keep });
  } finally {
    // One that gave up on a busy record has it open still, with what SQLite keeps beside it.
    for (const beside of ["", "-wal", "-shm"]) rmSync(`${made}${beside}`, { force: true });
    if (!kept.has(aside)) asideGone(places, aside);
  }
};

/** Whether the reset that this one waited for has put the record right: there's a copy that wasn't there, and the record reads well. */
const anotherDid = (places: Places, before: ReadonlySet<KeptAside>) =>
  [...asidesIn(places)].some((aside) => !before.has(aside)) &&
  wasWrong(places, places.folder).is === "nothing-found";

export const recordReset = async (resetting: Resetting): Promise<ResetEnded> => {
  const { places, turnAfter } = resetting;
  mkdirSync(places.folder, { recursive: true });
  const before = asidesIn(places);
  const turn = await turnAt(places, turnAfter);
  if (turn === null) return { is: "record-busy", aside: null };
  try {
    if (turn.is === "had-after-another" && anotherDid(places, before)) return { is: "another-did" };
    return await resetNow(resetting);
  } finally {
    turn.done();
  }
};
