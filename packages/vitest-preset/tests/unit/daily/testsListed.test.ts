import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { type KindName, kindNameSchema } from "#src/daily/kinds.ts";
import {
  type Listed,
  listedFromSchema,
  listedReportSchema,
  listingFaults,
  listingLines,
  loadedSaid,
} from "#src/daily/testsListed.ts";

/** `pnpm tests:list` (slice-031e): what it prints, and what it refuses to print, from the runs that skipped every body. */

type Report = z.input<typeof listedReportSchema>["testResults"][number];
type Name = Report["name"];
/** What's otherwise than usual: the file's status, what it said, and its tests' status. */
interface Over {
  readonly file?: Report["status"];
  readonly message?: Name;
  readonly test?: Report["status"];
}

const listed = (
  kind: z.input<typeof kindNameSchema>,
  files: Readonly<Record<Name, readonly Name[]>>,
  over: Over,
): Listed => ({
  kind: kindNameSchema.parse(kind),
  report: listedReportSchema.parse({
    testResults: Object.entries(files).map(([name, tests]) => ({
      name,
      status: over.file ?? "passed",
      ...(over.message === undefined ? {} : { message: over.message }),
      assertionResults: tests.map((fullName) => ({ fullName, status: over.test ?? "skipped" })),
    })),
  }),
});

const FROM = listedFromSchema.parse("/r");

describe("the list of every test", () => {
  it("is a heading and a count for each kind, its packages together, then each file's", () => {
    // Act
    const lines = listingLines(
      [
        listed("unit", { "/repo/b.test.ts": ["b one"] }, {}),
        listed("stress", { "/repo/s.feature": ["s one"] }, {}),
        listed("unit", { "/repo/a.test.ts": ["a one", "a two"] }, {}),
      ],
      listedFromSchema.parse("/repo"),
    );

    // Assert
    expect(lines[0]).toBe("## unit: 3");
    expect(lines.slice(1, 6)).toStrictEqual([
      "a.test.ts: 2",
      "  a one",
      "  a two",
      "b.test.ts: 1",
      "  b one",
    ]);
    expect(lines.slice(6)).toContain("## stress: 1");
    expect(lines).toContain("## property: 0");
  });

  it("says how many there are apart, where a file is listed once for each project that has it", () => {
    // Arrange
    const both = ["/r/a", "/r/b"].map((file) => listed("scenarios", { [file]: ["x", "y"] }, {}));

    // Act
    const lines = listingLines([...both, listed("scenarios", { "/r/a": ["x", "y"] }, {})], FROM);

    // Assert
    expect(lines).toContain(
      "## scenarios: 6, which are 4, some listed once for each project that has them",
    );
    expect(lines.filter((line) => line === "a: 2")).toHaveLength(2);
  });
});

describe("the list of every test, its files given in any order", () => {
  it("keeps the files in order, whichever came first", () => {
    // Act
    const one = listingLines([listed("unit", { "/r/a": ["x"], "/r/b": ["y"] }, {})], FROM);

    // Act, Assert
    expect(
      listingLines([listed("unit", { "/r/b": ["y"], "/r/a": ["x"] }, {})], FROM),
    ).toStrictEqual(one);
  });
});

describe("a list that isn't whole", () => {
  it("is refused where a file didn't load, as its tests would be missing", () => {
    // Arrange
    const why = { file: "failed", message: "no such module" };

    // Act, Assert
    expect(listingFaults([listed("unit", { "/r/a": [] }, why)])).toStrictEqual([
      "unit: /r/a didn't load: no such module",
    ]);
    expect(listingFaults([listed("unit", { "/r/a": [] }, { file: "failed" })])).toStrictEqual([
      "unit: /r/a didn't load: ",
    ]);
  });

  it("is refused where a body ran, and not where each was skipped", () => {
    // Arrange
    const ran = listed("unit", { "/r/a": ["x"] }, { test: "passed" });
    const failed = listed("unit", { "/r/a": ["y"] }, { test: "failed" });

    // Act, Assert
    expect(listingFaults([ran, failed])).toStrictEqual(["unit: x was run", "unit: y was run"]);
    expect(listingFaults([listed("unit", { "/r/a": ["x"] }, {})])).toStrictEqual([]);
  });
});

describe("the kinds that are only loaded", () => {
  const STRESS: readonly KindName[] = [kindNameSchema.parse("stress")];

  it("are said with how many tests each has", () => {
    // Act
    const said = loadedSaid(STRESS, [listed("stress", { "/r/a": ["x", "y"], "/r/b": ["z"] }, {})]);

    // Assert
    expect(said).toStrictEqual({ passed: true, lines: ["tests-load ✓: stress, 3 tests"] });
  });

  it("fail for a file that can't load, saying why", () => {
    // Arrange
    const over = { file: "failed", message: "no such module" };

    // Act
    const said = loadedSaid(STRESS, [
      listed("stress", { "/r/a": ["x"] }, {}),
      listed("stress", { "/r/b": [] }, over),
    ]);

    // Assert
    expect(said).toStrictEqual({
      passed: false,
      lines: ["✗ stress: /r/b didn't load: no such module"],
    });
  });

  it("fail where a kind has no test, as nothing was loaded", () => {
    // Act
    const said = loadedSaid(STRESS, []);

    // Assert
    expect(said).toStrictEqual({ passed: false, lines: ["✗ stress: no test was found"] });
  });
});
