import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import type { Words } from "#tests/helpers/written.ts";

/** A row of the fences' table, in rows.ts, and what makes one (slice-031f, FENCE-1). */

/** A file as if it were in the repo; its name matters where a fence is by a file's own. */
const plantedAtSchema = defaultBranded("PlantedAt", z.string().startsWith("packages/")).schema();
type PlantedAt = Inferred<typeof plantedAtSchema>;
const plantedCodeSchema = defaultBranded("PlantedCode", z.string().endsWith(";\n")).schema();
export type PlantedCode = Inferred<typeof plantedCodeSchema>;

/** Each fence, by words only its message has. */
export const fenceSchema = z.enum([
  "run in browsers",
  "opens SQLite one way",
  "only its src/adapters",
  "Evolu stays behind its fence",
  "version 1's schemas",
  "never by its folder",
  "never for its own src/",
  "for tests alone",
  "for its own tests, by path",
  "for dalbo-store-tests alone",
  "from another kind's folder",
  "loads the parser",
]);
export type Fence = Inferred<typeof fenceSchema>;
export const FENCE = fenceSchema.enum;
/** Refused by a rule that isn't one of the fences: a test's own temp folder. */
export const TEMP_FOLDER = "tempFolder";

export interface FenceRow {
  readonly at: PlantedAt;
  readonly code: PlantedCode;
  /** Words of what refuses it; null where it's let by. */
  readonly refusedBy: Fence | typeof TEMP_FOLDER | null;
}

/** Each code in each place, all with one outcome. */
export const rows = (
  places: readonly Words[],
  codes: readonly Words[],
  refusedBy: FenceRow["refusedBy"],
): readonly FenceRow[] =>
  places.flatMap((place) =>
    codes.map((code) => ({
      at: plantedAtSchema.parse(`packages/${place}`),
      code: plantedCodeSchema.parse(code),
      refusedBy,
    })),
  );
export const whole = (...from: readonly Words[]): readonly PlantedCode[] =>
  from.map((path) =>
    plantedCodeSchema.parse(`import * as it from "${path}";\nexport const planted = it;\n`),
  );
export const inEach = (packages: readonly Words[], file: Words): readonly Words[] =>
  packages.map((name) => `${name}/${file}`);
