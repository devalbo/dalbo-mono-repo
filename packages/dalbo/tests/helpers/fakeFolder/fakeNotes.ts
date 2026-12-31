import type { CommandName } from "dalbo-facts";
import { UNNAMED } from "dalbo-facts/shared-test";
import { memoryFileOps } from "dalbo-store-json/shared-test";
import type { FolderPorts } from "#src/adapters/folderPorts.ts";
import { writeNotesBy } from "#src/adapters/opening/writeNotes.ts";
import { factsGiven } from "#shared-test/opening.ts";

/** The notes of a fake folder's writes, in files in memory, each by `command` where a test says which it runs (slice-062g). */
export const fakeNotes = (command: CommandName | undefined): FolderPorts["writeNotesIn"] => {
  const me = () => ({ ...UNNAMED.me(), ...(command === undefined ? {} : { command }) });
  return writeNotesBy(
    factsGiven({ naming: { ...UNNAMED, me } }),
    memoryFileOps(new Map(), new Set()).ops,
  );
};
