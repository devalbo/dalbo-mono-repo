import { readdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { defaultBranded, type Inferred, type ShownWords, shownWords } from "dalbo-brands";
import { type FilePath, filePathSchema, type Timestamp, timestampSchema } from "dalbo-facts";
import { z } from "zod";
import type { KilledReport } from "#src/recording/trouble/killed/killed.contract.ts";
import {
  KEPT_FOR_DAYS,
  type Report,
  REPORTS_A_DAY,
} from "#src/recording/trouble/trouble.contract.ts";

/** The files of `trouble/`, whichever kind of report each has (slices 033d and 062g): how they're named, how long they're kept, and each put there whole. */

/** A report's name: when it's from, with no colon in it, and its process; `.writing` after it, one that was still being written, by the process before that where more than one may be at it. */
export const reportNameSchema = defaultBranded(
  "ReportName",
  z.string().regex(/^\d{4}-\d\d-\d\dT[\d.-]+Z-\d+\.json(?:(?:\.\d+)?\.writing)?$/u),
).schema();
export type ReportName = Inferred<typeof reportNameSchema>;

export const isWhole = (name: ReportName): boolean => name.endsWith(".json");

/** The reports' names in the folder, first to last; whatever else is in it is let be. */
export const namesIn = async (folder: FilePath): Promise<readonly ReportName[]> => {
  const entries = await readdir(folder);
  return entries.toSorted().flatMap((entry) => {
    const name = reportNameSchema.safeParse(entry);
    return name.success ? [name.data] : [];
  });
};

/** A moment as names begin with it, so that they sort by when they're from. */
export const inNames = (at: Timestamp): ShownWords => shownWords(at.replaceAll(":", "-"));

/** Whether a report is from `at` or later, by its name. */
export const isFrom = (name: ReportName, at: Timestamp): boolean => shownWords(name) >= inNames(at);

export const placedIn = (folder: FilePath, name: ReportName): FilePath =>
  filePathSchema.parse(join(folder, name));

/** The whole of a report in `file`, on the disk as this returns. */
export const written = (file: FilePath, report: Report | KilledReport): Promise<void> =>
  writeFile(file, `${JSON.stringify(report, null, 2)}\n`, { flush: true });

/** `report` in `file`, put there whole, over what was there. */
export const put = async (file: FilePath, report: Report | KilledReport): Promise<void> => {
  const writing = filePathSchema.parse(`${file}.writing`);
  await written(writing, report);
  await rename(writing, file);
};

/** One read by its schema; null where it can't be. */
export const readIn = async <T>(
  file: FilePath,
  schema: Pick<z.ZodType<T>, "parse">,
): Promise<T | null> => {
  try {
    const text = await readFile(file, "utf8");
    return schema.parse(JSON.parse(text));
  } catch {
    return null;
  }
};

/** Whether the day of `at` has all it may. */
export const isDayFull = (names: readonly ReportName[], at: Timestamp): boolean => {
  const day = at.slice(0, "2026-12-28".length);
  return names.filter((name) => isWhole(name) && name.startsWith(day)).length >= REPORTS_A_DAY;
};

/** The oldest one may be from, as it's `now`. */
export const oldestKept = (now: Timestamp): Timestamp => {
  const from = new Date(now);
  from.setUTCDate(from.getUTCDate() - KEPT_FOR_DAYS);
  return timestampSchema.parse(from.toISOString());
};

const nothing = (): void => {
  // an old one that can't be removed changes nothing a command does
};

/** Those too old taken away, as one more is kept. */
export const oldTakenAway = async (
  folder: FilePath,
  names: readonly ReportName[],
  now: Timestamp,
): Promise<void> => {
  const tooOld = names.filter((name) => !isFrom(name, oldestKept(now)));
  await Promise.all(
    tooOld.map((name) => rm(placedIn(folder, name), { force: true }).catch(nothing)),
  );
};
