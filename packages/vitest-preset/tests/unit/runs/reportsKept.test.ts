import { mkdirSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, expect, it, onTestFinished, vi } from "vitest";
import { reportKeptFor } from "#bin/check/telling.ts";
import { quickTelling } from "#bin/quick/telling.ts";
import { devCheckTypeSchema } from "#src/daily/checkList.contract.ts";
import { tempFolder } from "dalbo-vitest-preset";
import { fileTextSchema } from "#src/quick/quick.contract.ts";
import { toldFileSchema } from "#src/runs/handed.ts";

/** moon's own reports, put beside the file a run tells in (slice-003a4, Design 11). */

const REPORT = fileTextSchema.parse('{"status":"completed","actions":[]}');
const AFRESH = fileTextSchema.parse('{"status":"failed","actions":[]}');
const RUN: Parameters<typeof quickTelling>[1] = {
  is: "runs",
  command: "quick",
  runs: [devCheckTypeSchema.parse("lint")],
  leavesOut: [],
  cache: "allowed",
};
const toldIn = () => toldFileSchema.parse(join(tempFolder("reports-kept-"), "told.jsonl"));

describe("a quick run's reports from moon", () => {
  it.each([
    { reports: [REPORT], kept: { "moon-quick.json": REPORT } },
    {
      reports: [AFRESH, REPORT],
      kept: { "moon-quick-afresh.json": AFRESH, "moon-quick.json": REPORT },
    },
    { reports: [null], kept: {} },
  ])("are beside what it tells, each by what it was for: $kept", ({ reports, kept }) => {
    // Arrange
    const file = toldIn();

    // Act
    quickTelling(file, RUN).ran({ byMoon: [], byEdit: [], reports });

    // Assert
    const folder = dirname(file);
    const names = readdirSync(folder).filter((name) => name.startsWith("moon-"));
    const found = names.map((name) => [name, readFileSync(join(folder, name), "utf8")]);
    expect(Object.fromEntries(found)).toStrictEqual(kept);
  });
});

describe("a report that can't be kept", () => {
  it("is said, and stops nothing", () => {
    // Arrange
    const file = toldIn();
    mkdirSync(join(dirname(file), "moon-tests.json"));
    const write = vi.spyOn(process.stderr, "write").mockReturnValue(true);
    onTestFinished(() => {
      write.mockRestore();
    });

    // Act
    reportKeptFor(file, "tests", REPORT);

    // Assert
    expect(write.mock.calls.flat().join("")).toContain(
      "moon's report can't be kept: Error: EISDIR",
    );
  });
});
