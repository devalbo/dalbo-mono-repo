import { randomUUID } from "node:crypto";
import { existsSync, linkSync, mkdirSync, rmSync } from "node:fs";
import { shownWords } from "dalbo-brands";
import { z } from "zod";
import type { Moment } from "#src/sharedRecord.contract.ts";
import { FORMAT_1 } from "./format1.ts";
import { type FolderPath, folderPathSchema, type Places } from "#src/node/places.ts";
import { openedToChange } from "#src/node/sqlite.ts";

/**
 * The record, made whole beside its name and then put in place (slice-031h2, Design 1), so nobody opens one half made. Many may
 * make one at once: the first to be linked is the record, and the others are thrown away.
 */

const THERE = z.object({ code: z.literal("EEXIST") });

/** Where another has put theirs there first, theirs is the record. */
export const putInPlace = (made: FolderPath, record: FolderPath): void => {
  try {
    linkSync(made, record);
  } catch (error) {
    if (!THERE.safeParse(error).success) throw error;
  }
};

/** A new record at `file`, whole, with nothing running and one change: that it was made. */
export const newRecordAt = (file: FolderPath, now: Moment): void => {
  const making = openedToChange(file);
  making.exec(shownWords("pragma journal_mode = wal"));
  making.exec(FORMAT_1);
  making.run(shownWords("insert into changes values (1, ?, 'made', null, null, 0, 1)"), [now]);
  making.close();
};

export const recordMade = ({ folder, running, record }: Places, now: Moment): void => {
  mkdirSync(folder, { recursive: true });
  mkdirSync(running, { recursive: true });
  if (existsSync(record)) return;
  const made = folderPathSchema.parse(`${record}.${randomUUID()}.making`);
  newRecordAt(made, now);
  putInPlace(made, record);
  rmSync(made);
};
