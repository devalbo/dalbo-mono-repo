import type { FactSchemas } from "dalbo-facts";
import {
  type ListDiffers,
  listHeldTo,
  type Migration,
  StoreListDiffersError,
} from "dalbo-store-interface";
import { knownMigrations } from "./known.ts";
import type { SqliteConnection } from "#src/sqliteFile.ts";
import type { SqliteSchema } from "#src/sqliteStore.ts";
import { listOn, type OpenedAt, type OpenedTo, openedThere, walBeside } from "./listOn.ts";

/** A file's list held to its schema's: `StoreListDiffersError`, before a row is read or written, where they aren't the same (slice-062, Design 2). */

/** Asked of a connection as it's opened, at each read and at each write. */
export type HoldList = (client: SqliteConnection) => void;

/** This dalbo's own list, read once. */
export const ownListOf = <S extends FactSchemas<S>>({
  migrations,
}: SqliteSchema<S>): readonly Migration[] => knownMigrations(migrations);

const refused = (differs: ListDiffers): never => {
  // fails loudly: the store isn't this dalbo's to use, and the command is refused with why
  throw new StoreListDiffersError("sqlite", differs);
};

export const holdingTo =
  (own: readonly Migration[]): HoldList =>
  (client) => {
    const differs = listHeldTo(listOn(client), own);
    if (differs !== null) refused(differs);
  };

/** `file` open in `mode`, its list held before anything else is asked of it; closed again if it's refused. */
const heldIn = (at: OpenedAt, hold: HoldList, mode: OpenedTo): SqliteConnection => {
  const opened = openedThere(at, mode);
  if (opened.client === null) {
    const { found } = opened;
    return refused(found.is === "no-file" ? { is: "missing", found: "no-file" } : found);
  }
  try {
    hold(opened.client);
  } catch (error) {
    opened.client.close();
    // fails loudly: what the list was refused with, the file closed again
    throw error;
  }
  return opened.client;
};

/**
 * `file` open, its list held. Where there's a `-wal` beside it, first on a connection that can't write, so one that's refused is left as it was
 * (`walBeside` says why); and again on the one that's given, since another dalbo may have come between.
 */
export const openedHeld = (at: OpenedAt, own: readonly Migration[]): SqliteConnection => {
  const hold = holdingTo(own);
  if (walBeside(at.file)) heldIn(at, hold, "ro").close();
  return heldIn(at, hold, "rw");
};
