import { defaultBranded, type Inferred } from "dalbo-brands";
import { join } from "node:path";
import { z } from "zod";
import { MACHINE_FOLDER, MACHINE_SETTINGS_FILE } from "#src/machine.contract.ts";
import { RUNNING_FOLDER, SHARED_RECORD, SHARED_VIEW } from "#src/sharedRecord.contract.ts";

/** Where each thing is, under a home (slice-031h2). */
export const folderPathSchema = defaultBranded("SharedFolderPath", z.string().min(1)).schema();
export type FolderPath = Inferred<typeof folderPathSchema>;

export interface Places {
  readonly folder: FolderPath;
  readonly record: FolderPath;
  readonly view: FolderPath;
  readonly running: FolderPath;
  readonly settings: FolderPath;
}
export const placesIn = (home: FolderPath): Places => {
  const at = (...names: readonly FolderPath[]) =>
    folderPathSchema.parse(join(home, MACHINE_FOLDER, ...names));
  return {
    folder: at(),
    record: at(folderPathSchema.parse(SHARED_RECORD)),
    view: at(folderPathSchema.parse(SHARED_VIEW)),
    running: at(folderPathSchema.parse(RUNNING_FOLDER)),
    settings: folderPathSchema.parse(join(home, MACHINE_SETTINGS_FILE)),
  };
};
