import { mkdir } from "node:fs/promises";
import { shownWords } from "dalbo-brands";
import { durationMsSchema, type FilePath, whyOf } from "dalbo-facts";
import { z } from "zod";
import {
  killedReportSchema,
  type ReportsThere,
} from "#src/recording/trouble/killed/killed.contract.ts";
import {
  type Kept,
  type Report,
  reportSchema,
  type TroubleReports,
} from "#src/recording/trouble/trouble.contract.ts";
import {
  inNames,
  isDayFull,
  isWhole,
  namesIn,
  oldTakenAway,
  placedIn,
  put,
  readIn,
  type ReportName,
  reportNameSchema,
} from "./reportFiles.ts";

/**
 * The reports of what went wrong, on Node: a file each in `trouble/` (slice-033d, Design 6). Each is written beside its place and put there
 * whole, so nobody reads half of one. Nothing here ever throws: a report that can't be kept changes nothing.
 */

/** A report of either kind: a command's own, and a killed one's. */
const eitherSchema = z.union([reportSchema, killedReportSchema]);

/** By when it was first told of, or else written. */
const nameOf = ({ at, firstToldAt, process }: Report): ReportName =>
  reportNameSchema.parse(`${inNames(firstToldAt ?? at)}-${process}.json`);

const nothing = (): void => {
  // a report that can't be written changes nothing a command does
};

/** Written once, and how long that took put in it by a second; without that, the first is as good. */
const putTimed = async (file: FilePath, report: Report): Promise<void> => {
  const began = performance.now();
  await put(file, report);
  const took = Math.round(performance.now() - began);
  const diskWriteMs = durationMsSchema.parse(took);
  await put(file, { ...report, computer: { ...report.computer, diskWriteMs } }).catch(nothing);
};

/** `report` in its own file, once it's written, and those too old taken away; or that the day has all it may. */
const keptIn = async (folder: FilePath, report: Report): Promise<Kept> => {
  await mkdir(folder, { recursive: true });
  const names = await namesIn(folder);
  if (isDayFull(names, report.at)) return { is: "day-full" };
  const file = placedIn(folder, nameOf(report));
  await putTimed(file, report);
  await oldTakenAway(folder, names, report.at);
  return { is: "kept", file };
};

export const nodeReports = (folder: FilePath): TroubleReports & ReportsThere => ({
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
    const reports = await Promise.all(files.map((file) => readIn(file, eitherSchema)));
    return new Map(files.map((file, at) => [file, reports[at] ?? null]));
  },
});
