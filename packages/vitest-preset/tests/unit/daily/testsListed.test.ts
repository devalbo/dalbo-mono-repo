import { describe, expect, it } from "vitest";
import { kindNameSchema } from "../../../src/daily/kinds.ts";
import {
  type Listed,
  listedReportSchema,
  listingFaults,
  listingLines,
} from "../../../src/daily/testsListed.ts";

/** `pnpm tests:list` (slice-031e): what it prints, and what it refuses to print, from the runs that skipped every body. */

const listed = (
  kind: string,
  files: Readonly<Record<string, readonly string[]>>,
  over: Readonly<Record<string, string>> = {},
): Listed => ({
  kind: kindNameSchema.parse(kind),
  report: listedReportSchema.parse({
    testResults: Object.entries(files).map(([name, tests]) => ({
      name,
      status: over["file"] ?? "passed",
      ...(over["message"] === undefined ? {} : { message: over["message"] }),
      assertionResults: tests.map((fullName) => ({ fullName, status: over["test"] ?? "skipped" })),
    })),
  }),
});

describe("the list of every test", () => {
  it("is a heading and a count for each kind, its packages together, then each file's", () => {
    const lines = listingLines(
      [
        listed("unit", { "/repo/b.test.ts": ["b one"] }),
        listed("stress", { "/repo/s.feature": ["s one"] }),
        listed("unit", { "/repo/a.test.ts": ["a one", "a two"] }),
      ],
      "/repo",
    );
    const [unit, , , , , , ...rest] = lines;
    expect(unit).toBe("## unit: 3");
    expect(lines.slice(1, 6)).toEqual([
      "a.test.ts: 2",
      "  a one",
      "  a two",
      "b.test.ts: 1",
      "  b one",
    ]);
    expect(rest).toContain("## stress: 1");
    expect(lines).toContain("## seams: 0");
  });

  it("says how many there are apart, where a file is listed once for each project that has it", () => {
    const both = ["/r/a", "/r/b"].map((file) => listed("scenarios", { [file]: ["x", "y"] }));
    const lines = listingLines([...both, listed("scenarios", { "/r/a": ["x", "y"] })], "/r");
    expect(lines).toContain(
      "## scenarios: 6, which are 4, some listed once for each project that has them",
    );
    expect(lines.filter((line) => line === "a: 2")).toHaveLength(2);
  });

  it("keeps the files in order, whichever came first", () => {
    const one = listingLines([listed("unit", { "/r/a": ["x"], "/r/b": ["y"] })], "/r");
    expect(listingLines([listed("unit", { "/r/b": ["y"], "/r/a": ["x"] })], "/r")).toEqual(one);
  });
});

describe("a list that isn't whole", () => {
  it("is refused where a file didn't load, as its tests would be missing", () => {
    const why = { file: "failed", message: "no such module" };
    expect(listingFaults([listed("unit", { "/r/a": [] }, why)])).toEqual([
      "unit: /r/a didn't load: no such module",
    ]);
    expect(listingFaults([listed("unit", { "/r/a": [] }, { file: "failed" })])).toEqual([
      "unit: /r/a didn't load: ",
    ]);
  });

  it("is refused where a body ran, and not where each was skipped", () => {
    const ran = listed("unit", { "/r/a": ["x"] }, { test: "passed" });
    const failed = listed("unit", { "/r/a": ["y"] }, { test: "failed" });
    expect(listingFaults([ran, failed])).toEqual(["unit: x was run", "unit: y was run"]);
    expect(listingFaults([listed("unit", { "/r/a": ["x"] })])).toEqual([]);
  });
});
