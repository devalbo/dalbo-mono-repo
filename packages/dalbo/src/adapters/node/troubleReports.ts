import { mkdir, readdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { defaultBranded, type Inferred, shownWords } from "dalbo-brands";
import {
  durationMsSchema,
  type FilePath,
  filePathSchema,
  timestampSchema,
  whyOf,
} from "dalbo-facts";
import { z } from "zod";
import {
  type Kept,
  KEPT_FOR_DAYS,
  type Report,
  REPORTS_A_DAY,
  reportSchema,
  type ReportsIn,
} from "#src/recording/trouble/trouble.contract.ts";

/**
 * The reports of what went wrong, on Node: a file each in `trouble/` (slice-033d, Design 6). Each is written beside its place and put there
 * whole, so nobody reads half of one. Nothing here ever throws: a report that can't be kept changes nothing.
 */

/** A report's name: when it's from, with no colon in it, and its process; `.writing` after it, one that was still being written. */
const reportNameSchema = defaultBranded(
  "ReportName",
  z.string().regex(/^\d{4}-\d\d-\d\dT[\d.-]+Z-\d+\.json(?:\.writing)?$/u),
).schema();
type ReportName = Inferred<typeof reportNameSchema>;

const isWhole = (name: ReportName): boolean => name.endsWith(".json");

/** The reports' names in the folder, first to last; whatever else is in it is let be. */
const namesIn = async (folder: FilePath): Promise<readonly ReportName[]> => {
  const entries = await readdir(folder);
  return entries.toSorted().flatMap((entry) => {
    const name = reportNameSchema.safeParse(entry);
    return name.success ? [name.data] : [];
  });
};

/** A moment as names begin with it, so that they sort by when they're from. */
const inNames = (at: Report["at"]) => at.replaceAll(":", "-");

/** By when it was first told of, or else written. */
const nameOf = ({ at, firstToldAt, process }: Report): ReportName =>
  reportNameSchema.parse(`${inNames(firstToldAt ?? at)}-${process}.json`);

const nothing = (): void => {
  // a report that can't be written, or an old one that can't be removed, changes nothing a command does
};

/** `report` in `file`, put there whole. */
const put = async (file: FilePath, report: Report): Promise<void> => {
  const writing = `${file}.writing`;
  await writeFile(writing, `${JSON.stringify(report, null, 2)}\n`, { flush: true });
  await rename(writing, file);
};

/** Written once, and how long that took put in it by a second; without that, the first is as good. */
const putTimed = async (file: FilePath, report: Report): Promise<void> => {
  const began = performance.now();
  await put(file, report);
  const took = Math.round(performance.now() - began);
  const diskWriteMs = durationMsSchema.parse(took);
  await put(file, { ...report, computer: { ...report.computer, diskWriteMs } }).catch(nothing);
};

/** The oldest there may be as `report` is written. */
const keptFrom = ({ at }: Report) => {
  const from = new Date(at);
  from.setUTCDate(from.getUTCDate() - KEPT_FOR_DAYS);
  const oldest = timestampSchema.parse(from.toISOString());
  return inNames(oldest);
};

/** One read by its schema; null where it can't be. */
const readReport = async (file: FilePath): Promise<Report | null> => {
  try {
    const text = await readFile(file, "utf8");
    return reportSchema.parse(JSON.parse(text));
  } catch {
    return null;
  }
};

const placedIn = (folder: FilePath, name: ReportName): FilePath =>
  filePathSchema.parse(join(folder, name));

/** `report` in its own file, once it's written, and those too old taken away; or that the day has all it may. */
const keptIn = async (folder: FilePath, report: Report): Promise<Kept> => {
  await mkdir(folder, { recursive: true });
  const names = await namesIn(folder);
  const day = report.at.slice(0, "2026-12-28".length);
  const ofItsDay = names.filter((name) => isWhole(name) && name.startsWith(day));
  if (ofItsDay.length >= REPORTS_A_DAY) return { is: "day-full" };
  const file = placedIn(folder, nameOf(report));
  await putTimed(file, report);
  const tooOld = names.filter((name) => name < keptFrom(report));
  await Promise.all(
    tooOld.map((name) => rm(placedIn(folder, name), { force: true }).catch(nothing)),
  );
  return { is: "kept", file };
};

export const nodeReports: ReportsIn = (folder) => ({
  keep: async (report) => {
    try {
      return await keptIn(folder, report);
    } catch (error) {
      return { is: "not-written", why: shownWords(whyOf(error)) };
    }
  },
  again: (file, report) => putTimed(file, report).catch(nothing),
  all: async (since) => {
    const names = await namesIn(folder).catch(() => []);
    const asked = names.filter(
      (name) => isWhole(name) && (since === null || name >= inNames(since)),
    );
    const files = asked.map((name) => placedIn(folder, name));
    const reports = await Promise.all(files.map((file) => readReport(file)));
    return new Map(files.map((file, at) => [file, reports[at] ?? null]));
  },
});
