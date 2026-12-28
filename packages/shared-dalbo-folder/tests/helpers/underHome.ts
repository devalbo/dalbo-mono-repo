import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { defaultBranded, type Inferred } from "dalbo-brands";
import { tempFolder } from "dalbo-vitest-preset";
import { z } from "zod";
import { type FolderPath, folderPathSchema, placesIn } from "#src/node/places.ts";

const settingsTextSchema = defaultBranded("SettingsText", z.string()).schema();
const settingsAre = (home: FolderPath, text: Inferred<typeof settingsTextSchema>) => {
  const { settings } = placesIn(home);
  mkdirSync(dirname(settings), { recursive: true });
  writeFileSync(settings, text);
};

/** One suite may have every worker, so one alone can hold them all (slice-031h4). */
const ALL_FOR_ONE = settingsTextSchema.parse(
  '{"pool": {"coresPercent": 95, "maxWorkersPerSuite": 1000}}',
);
/** A home made for a test, never the real one (slice-031h2), with nothing set. */
export const aHomeUnset = (): FolderPath => folderPathSchema.parse(tempFolder("shared-cases-"));
/** The same, where one suite may have every worker. */
export const aHome = (): FolderPath => {
  const home = aHomeUnset();
  settingsAre(home, ALL_FOR_ONE);
  return home;
};

/** All of its settings file, with one setting no dalbo knows. */
const WITH_ONE_UNKNOWN = settingsTextSchema.parse('{"pool": {"coresPercent": 100, "light": 2}}');
export const settingsWithOneUnknown = (home: FolderPath): void => {
  settingsAre(home, WITH_ONE_UNKNOWN);
};
