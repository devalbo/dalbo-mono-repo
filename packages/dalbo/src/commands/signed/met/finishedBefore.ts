import type { DalboFacts, FactId, FactOf } from "dalbo-facts";
import type { Note } from "dalbo-store-interface";
import type { Context } from "#src/adapters/ports.ts";
import type { Refused } from "#src/commands/result.ts";
import type { CommandStore } from "#src/commands/signed/commandStore.ts";
import type { Writer } from "#src/commands/storeAccess.ts";
import { type Meetings, ownFinished } from "./meetings.ts";
import { finishedAlready } from "./metWords.ts";
import { notedIn, readBack } from "./rowsNoted.ts";
import { sameThingFor } from "./sameThing.ts";

/**
 * A command that makes a new thing each time, asked by its author for what their stopped one made: nothing more is written, once
 * (slice-062g, Design 8). It's asked under the lock, where what was stopped has just been finished.
 */

/** One whose stores may meet a write that was stopped, and what they've met till now (slice-062g). */
export interface MeetingWriter extends Writer {
  readonly meetings: Meetings;
}

interface Kept {
  readonly note: Note;
  readonly rows: ReadonlyMap<FactId, FactOf<DalboFacts>>;
}

/** Who asks, and the store they ask it of. */
interface By {
  readonly store: Pick<CommandStore, "everyRowOf">;
  readonly writer: Pick<MeetingWriter, "me" | "meetings">;
}

export const finishedBefore = async (
  { recording }: Pick<Context, "recording">,
  { store, writer: { me, meetings } }: By,
  asked: readonly FactOf<DalboFacts>[],
): Promise<Refused | null> => {
  const command = recording?.command ?? null;
  const isSame = sameThingFor(command);
  if (command === null || isSame === null) return null;
  const kept = await Promise.all(
    ownFinished(meetings, me, command).map(async (note): Promise<Kept> => {
      const rows = await readBack(store, notedIn(note).own);
      return { note, rows };
    }),
  );
  const same = kept.filter(({ rows }) => isSame([...rows.values()], asked));
  if (same.length === 0) return null;
  for (const { note } of same) meetings.add({ is: "finished-its-own", note });
  const rows = new Map<FactId, FactOf<DalboFacts>>(same.flatMap((one) => [...one.rows]));
  const message = finishedAlready(
    same.map(({ note }) => note),
    rows,
  );
  return { success: false, error: { code: "WRITE_FINISHED", message } };
};
