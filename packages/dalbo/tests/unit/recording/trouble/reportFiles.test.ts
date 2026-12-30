import {
  closeSync,
  copyFileSync,
  mkdirSync,
  openSync,
  readdirSync,
  readFileSync,
  readSync,
  writeFileSync,
} from "node:fs";
import { basename, dirname, join } from "node:path";
import { durationMsSchema, type FilePath, filePathSchema, timestampSchema } from "dalbo-facts";
import { scratchFolder } from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { nodeReports } from "#src/adapters/node/kept/troubleReports.ts";
import {
  KEPT_FOR_DAYS,
  type Report,
  REPORTS_A_DAY,
  reportSchema,
  type TroubleReports,
} from "#src/recording/trouble/trouble.contract.ts";
import { reportWith } from "#tests/unit/recording/trouble/reports.ts";

/** The reports as files (slice-033d, Design 6): kept 14 days, 200 a day, and never a reason a command fails. */

const DAY_MS = durationMsSchema.parse(86_400_000);
/** Noon, UTC, so many days from today. */
const noon = (days: Parameters<typeof Array.prototype.at>[0]): Report["at"] => {
  const today = Math.floor(Date.now() / DAY_MS) * DAY_MS;
  return timestampSchema.parse(new Date(today + DAY_MS * (days + 0.5)).toISOString());
};

/** A folder for the reports, not made yet, as a repo's first trouble finds it. */
interface ReportsFolder {
  readonly folder: FilePath;
  readonly reports: ReturnType<typeof nodeReports>;
}
const reportsFolder = (): ReportsFolder => {
  const folder = filePathSchema.parse(join(scratchFolder().folder, "trouble"));
  return { folder, reports: nodeReports(folder) };
};

/** A report's file, which was written. */
const kept = async (reports: TroubleReports, report: Report): Promise<FilePath> => {
  const came = await reports.keep(report);
  expect(came).toMatchObject({ is: "kept" });
  return z.looseObject({ file: filePathSchema }).parse(came).file;
};

/** `file` again under the names of so many other processes. */
const copiedAs = (file: FilePath, processes: readonly Report["process"][]): void => {
  for (const process of processes) {
    copyFileSync(file, join(dirname(file), basename(file).replace("4712", String(process))));
  }
};
/** With these, a day has all it keeps but one, the first being there. */
const ALL_BUT_TWO: readonly Report["process"][] = Array.from(
  { length: REPORTS_A_DAY - 2 },
  (_, n) => reportWith({ process: 5000 + n }).process,
);

const readBack = (file: FilePath): Report =>
  reportSchema.parse(JSON.parse(readFileSync(file, "utf8")));

describe("a report kept (slice-033d)", () => {
  it("is the one file there, whole, with how long its own write took", async () => {
    // Arrange
    const { folder, reports } = reportsFolder();
    const report = reportWith({ at: noon(0), computer: { load: 9, cores: 14, diskWriteMs: null } });

    // Act
    const file = await kept(reports, report);

    // Assert
    const { computer, ...rest } = readBack(file);
    expect({ ...rest, computer: { ...computer, diskWriteMs: null } }).toStrictEqual(report);
    expect(computer.diskWriteMs).not.toBeNull();
    expect(readdirSync(folder)).toStrictEqual([basename(file)]);
  });

  it("is each in a file of its own, ten at once", async () => {
    // Arrange
    const { folder, reports } = reportsFolder();
    const ten = Array.from({ length: 10 }, (_, n) => reportWith({ at: noon(0), process: 100 + n }));

    // Act
    const files = await Promise.all(ten.map((report) => kept(reports, report)));

    // Assert
    expect(new Set(files).size).toBe(10);
    expect(readdirSync(folder)).toHaveLength(10);
  });
});

describe("a report written again (slice-033d)", () => {
  it("is written over, whole, as its command ends", async () => {
    // Arrange
    const { folder, reports } = reportsFolder();
    const file = await kept(reports, reportWith({ at: noon(0), ended: false }));

    // Act
    await reports.again(file, reportWith({ at: noon(0), ended: true, tookMs: 70_000 }));

    // Assert
    expect(readBack(file)).toMatchObject({ ended: true, tookMs: 70_000 });
    expect(readdirSync(folder)).toHaveLength(1);
  });

  it("is whole to one who was halfway through reading it", async () => {
    // Arrange
    const { reports } = reportsFolder();
    const before = reportWith({ at: noon(0), ended: false });
    const file = await kept(reports, before);
    const reading = openSync(file, "r");
    const half = Buffer.alloc(100);
    readSync(reading, half);

    // Act
    await reports.again(file, reportWith({ at: noon(0), ended: true, outside: [] }));
    const rest = readFileSync(reading, "utf8");
    closeSync(reading);

    // Assert
    const seen = reportSchema.parse(JSON.parse(`${half.toString("utf8")}${rest}`));
    expect(seen).toMatchObject({ ended: false, outside: before.outside });
  });
});

describe("how many reports are kept (slice-033d)", () => {
  it("is 200 of a day, and the next day afresh", async () => {
    // Arrange
    const { folder, reports } = reportsFolder();
    const first = await kept(reports, reportWith({ at: noon(-1) }));
    copiedAs(first, ALL_BUT_TWO);

    // Act
    const last = await reports.keep(reportWith({ at: noon(-1), process: 9001 }));
    const past = await reports.keep(reportWith({ at: noon(-1), process: 9002 }));
    const next = await reports.keep(reportWith({ at: noon(0), process: 9003 }));

    // Assert
    expect([last.is, past, next.is]).toStrictEqual(["kept", { is: "day-full" }, "kept"]);
    expect(readdirSync(folder)).toHaveLength(REPORTS_A_DAY + 1);
  });

  it("is of 14 days: one a day older goes as the next is written, and one a day younger stays", async () => {
    // Arrange
    const { folder, reports } = reportsFolder();
    const younger = await kept(reports, reportWith({ at: noon(1 - KEPT_FOR_DAYS) }));
    const older = basename(younger).replace(
      noon(1 - KEPT_FOR_DAYS).slice(0, 10),
      noon(-1 - KEPT_FOR_DAYS).slice(0, 10),
    );
    copyFileSync(younger, join(folder, older));

    // Act
    const today = await kept(reports, reportWith({ at: noon(0) }));

    // Assert
    expect(older).not.toBe(basename(younger));
    expect(readdirSync(folder).toSorted()).toStrictEqual(
      [basename(younger), basename(today)].toSorted(),
    );
  });
});

describe("an old report that can't be taken away (slice-033d)", () => {
  it("stays, and the new one's kept", async () => {
    // Arrange
    const { folder, reports } = reportsFolder();
    const old = "2026-01-01T00-00-00.000Z-1.json";
    mkdirSync(join(folder, old), { recursive: true });

    // Act
    const file = await kept(reports, reportWith({ at: noon(0) }));

    // Assert
    expect(readdirSync(folder).toSorted()).toStrictEqual([old, basename(file)]);
  });
});

describe("the reports read (slice-033d)", () => {
  it("are none where there's no folder", async () => {
    // Act
    const all = await reportsFolder().reports.all(null);

    // Assert
    expect(all.size).toBe(0);
  });

  it("are those from a time on", async () => {
    // Arrange
    const { reports } = reportsFolder();
    await kept(reports, reportWith({ at: noon(-2) }));
    const later = await kept(reports, reportWith({ at: noon(0) }));

    // Act
    const all = await reports.all(noon(-1));

    // Assert
    expect([...all.keys()]).toStrictEqual([later]);
  });
});

describe("the reports read beside what isn't one (slice-033d)", () => {
  it("are dalbo's own alone, whatever else is in the folder let be", async () => {
    // Arrange
    const { folder, reports } = reportsFolder();
    const own = await kept(reports, reportWith({ at: noon(0) }));
    writeFileSync(join(folder, "notes.json"), "{}");

    // Act
    const all = await reports.all(null);

    // Assert
    expect([...all.keys()]).toStrictEqual([own]);
    expect(readdirSync(folder)).toContain("notes.json");
  });

  it("are null for one half written, and for a newer dalbo's, the rest read", async () => {
    // Arrange
    const { folder, reports } = reportsFolder();
    const whole = await kept(reports, reportWith({ at: noon(0) }));
    const text = readFileSync(whole, "utf8");
    const named = (process: "4713" | "4714") =>
      join(folder, basename(whole).replace("4712", process));
    writeFileSync(named("4713"), text.slice(0, text.length / 2));
    writeFileSync(named("4714"), JSON.stringify({ ...readBack(whole), memory: 12 }));

    // Act
    const all = await reports.all(null);

    // Assert
    expect([...all.values()].filter((each) => each === null)).toHaveLength(2);
    expect(all.get(whole)).toStrictEqual(readBack(whole));
  });
});

describe("a report that can't be written (slice-033d)", () => {
  it("says it wasn't written and why, and throws nothing, nor does writing it again or reading", async () => {
    // Arrange
    const file = join(scratchFolder().folder, "a-file");
    writeFileSync(file, "");
    const under = filePathSchema.parse(join(file, "trouble"));
    const reports = nodeReports(under);

    // Act
    const came = await reports.keep(reportWith({}));

    // Assert
    expect(JSON.stringify(came)).toMatch(/^\{"is":"not-written","why":"\S/u);
    await expect(
      reports.again(filePathSchema.parse(join(under, "a.json")), reportWith({})),
    ).resolves.toBeUndefined();
    await expect(reports.all(null)).resolves.toStrictEqual(new Map());
  });
});
