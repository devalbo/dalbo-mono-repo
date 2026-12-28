import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { tempFolder } from "dalbo-vitest-preset";
import { type FolderPath, folderPathSchema, placesIn } from "#src/node/places.ts";

/** A home made for a test, never the real one (slice-031h2). */
export const aHome = (): FolderPath => folderPathSchema.parse(tempFolder("shared-cases-"));

/** All of its settings file, with one setting no dalbo knows. */
const WITH_ONE_UNKNOWN = '{"pool": {"coresPercent": 100, "light": 2}}';
export const settingsWithOneUnknown = (home: FolderPath): void => {
  const { settings } = placesIn(home);
  mkdirSync(dirname(settings), { recursive: true });
  writeFileSync(settings, WITH_ONE_UNKNOWN);
};
