import { memoryFileOps } from "dalbo-store-json/shared-test";
import type { FolderPorts } from "#src/adapters/folderPorts.ts";
import { writeNotesBy } from "#src/adapters/opening/writeNotes.ts";
import { factsGiven } from "#shared-test/opening.ts";

/** The notes of a fake folder's writes, in files in memory (slice-062g). */
export const fakeNotes = (): FolderPorts["writeNotesIn"] =>
  writeNotesBy(factsGiven(), memoryFileOps().ops);
