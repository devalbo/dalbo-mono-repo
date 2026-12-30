import type { Agent, DalboFacts, StoreFolder } from "dalbo-facts";
import type { Noting } from "dalbo-store-combined";
import { type EndedNotes, noteNameSchema, type NotesUnderTheLock } from "dalbo-store-interface";
import type { FileOps } from "dalbo-store-json";
import { unfinishedNotes } from "#src/adapters/node/kept/unfinishedNotes.ts";
import type { FactsTimed } from "#src/recording/usage/lockTimings.contract.ts";

/** The notes of the writes to one store folder, and what a new one says of the command that writes (slice-062g, Design 1). */

/** Who a note says is writing, by which dalbo, and the log of those killed at it. */
export type NotedBy = Pick<FactsTimed, "naming" | "version" | "killedIn">;

export interface WriteNotes extends Pick<Noting<DalboFacts>, "begun"> {
  readonly notes: EndedNotes & NotesUnderTheLock;
  /** What came of a stopped write, told to the log of the command that was killed at it: by whom it was dealt with, now. */
  readonly settledBy: (by: Agent) => Noting<DalboFacts>["settled"];
}

/** By the process, the command and the time that the lock's own note names, so the two are known for one. The time is the day's: a store's `clock` counts from the process's start. */
export const writeNotesBy =
  ({ naming, version, killedIn }: NotedBy, ops: FileOps) =>
  (folder: StoreFolder): WriteNotes => ({
    notes: unfinishedNotes(folder, ops),
    settledBy: (by) => (note, had) =>
      killedIn(folder).settled(note, { had: [...had], by, at: naming.me().since }),
    begun: async () => {
      const dalbo = await version();
      const { process, command, since: at } = naming.me();
      const time = at.toLowerCase().replaceAll(/[^0-9t]/gu, "");
      // Two writes of one moment are told apart by chance.
      const name = noteNameSchema.parse(`${time}-${crypto.randomUUID().slice(0, 8)}`);
      return { format: 1, name, command, at, process, dalbo };
    },
  });
