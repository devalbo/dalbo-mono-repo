import { randomUUID } from "node:crypto";
import { existsSync, rmSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import { type FolderPath, folderPathSchema, type Places } from "#src/node/places.ts";
import { type Connection, isBusy, openedToLook } from "#src/node/sqlite.ts";
import { brokenOrThrown } from "#src/say/broken.ts";
import { SHARED_RECORD } from "#src/sharedRecord.contract.ts";
import { copiedInto } from "./copied.ts";

/** The old record read, where it can be (slice-031h6). */

type Reads<Read> = (connection: Connection, record: FolderPath) => Read;

/** What `reads` gives of the record at `record`, or null where it isn't there, is what's wrong, or is another's for now. */
export const readAt = <Read>(record: FolderPath, reads: Reads<Read>): Read | null => {
  if (!existsSync(record)) return null;
  const connection = openedToLook(record);
  const read = new Map<"read", Read>();
  try {
    isBusy(() => {
      read.set("read", reads(connection, record));
    });
    return read.get("read") ?? null;
  } catch (error) {
    brokenOrThrown(z.instanceof(Error).parse(error), { record });
    return null;
  } finally {
    connection.close();
  }
};

/** `work` on a copy of the record in `from`, made for it and taken away after: what's there is never opened, and never changed. */
export const onCopy = <Answer>(
  { folder }: Pick<Places, "folder">,
  from: FolderPath,
  work: (record: FolderPath) => Answer,
): Answer => {
  const copy = folderPathSchema.parse(join(folder, `looked-at.${randomUUID()}`));
  try {
    copiedInto(from, copy);
    return work(folderPathSchema.parse(join(copy, SHARED_RECORD)));
  } finally {
    rmSync(copy, { recursive: true, force: true });
  }
};
