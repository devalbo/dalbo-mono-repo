import { type DalboFacts, type StoreFolder, timestampSchema } from "dalbo-facts";
import type { Noting } from "dalbo-store-combined";
import { type EndedNotes, noteNameSchema, type NotesUnderTheLock } from "dalbo-store-interface";
import type { FileOps } from "dalbo-store-json";
import { unfinishedNotes } from "#src/adapters/node/kept/unfinishedNotes.ts";
import type { FactsTimed } from "#src/recording/usage/lockTimings.contract.ts";

/** The notes of the writes to one store folder, and what a new one says of the command that writes (slice-062g, Design 1). */

export interface WriteNotes extends Pick<Noting<DalboFacts>, "begun"> {
  readonly notes: EndedNotes & NotesUnderTheLock;
}

/** By the process and the command that the lock's own note names, so the two are known for one. */
export const writeNotesBy =
  ({ naming, clock, version }: Pick<FactsTimed, "naming" | "clock" | "version">, ops: FileOps) =>
  (folder: StoreFolder): WriteNotes => ({
    notes: unfinishedNotes(folder, ops),
    begun: async () => {
      const dalbo = await version();
      const { process, command } = naming.me();
      const at = timestampSchema.parse(new Date(clock.now()).toISOString());
      const time = at.toLowerCase().replaceAll(/[^0-9t]/gu, "");
      // Two writes of one moment are told apart by chance.
      const name = noteNameSchema.parse(`${time}-${crypto.randomUUID().slice(0, 8)}`);
      return { format: 1, name, command, at, process, dalbo };
    },
  });
