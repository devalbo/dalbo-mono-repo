import { repoPathSchema } from "dalbo-limits";
import { describe, expect, it } from "vitest";
import type { Import } from "#src/partRules/subjects/found.ts";
import { listingOf } from "#src/partRules/subjects/listing.ts";
import { lookedAt } from "#src/partRules/subjects/looked.ts";
import { subjectsReport } from "#src/partRules/subjects/report.ts";
import {
  rowSchema,
  type SubjectRow,
  type SubjectsLookedAt,
} from "#src/partRules/subjects/subjects.contract.ts";
import { pathsOf } from "#tests/helpers/fakePorts.ts";
import type { Count, Words } from "#tests/helpers/written.ts";
import { HOLDS, LIST, type Row, SRC } from "./given.ts";

/** What subject-uses makes of the imports it's given, with no lint: what the faults planted by StrykerJS showed no test held (slice-069). */

const importOf = (file: Words, line: Count, uses: Words): Import => ({
  file: repoPathSchema.parse(`${SRC}/${file}`),
  line,
  uses: repoPathSchema.parse(`${SRC}/${uses}`),
  isPassedOn: false,
});
const lookedOver = (files: readonly Words[], ...imports: readonly Import[]): SubjectsLookedAt =>
  lookedAt(pathsOf(...files.map((file) => `${SRC}/${file}`)), imports, HOLDS);
const rowsOf = (...rows: readonly Row[]): readonly SubjectRow[] =>
  rows.map(([subject, uses, most]) => rowSchema.parse({ subject, uses, most }));

describe("a pair among others", () => {
  it("is held to its own row, and not to another's of either part", () => {
    // Arrange
    const looked = lookedOver(
      [],
      importOf("runs/a.ts", 1, "stores/a.ts"),
      importOf("runs/a.ts", 2, "stores/b.ts"),
    );
    const rows = rowsOf(["runs", "slices", 3], ["slices", "stores", 3], ["runs", "stores", 1]);

    // Act
    const { lines } = subjectsReport({ ...looked, gone: [] }, rows, []);

    // Assert
    expect(lines[0]).toBe(
      `✗ runs uses 2 files of stores, past the 1 of ${LIST}: what two parts need goes to the ground, or the program hands it over`,
    );
  });

  it("is listed with each file by those that use it, and no others", () => {
    // Arrange
    const { found } = lookedOver(
      [],
      importOf("runs/a.ts", 1, "stores/a.ts"),
      importOf("runs/a.ts", 2, "stores/b.ts"),
      importOf("runs/b.ts", 1, "stores/a.ts"),
    );

    // Act
    const { lines } = listingOf("runs", found);

    // Assert
    expect(new Set(lines)).toStrictEqual(
      new Set<Words>([
        "runs uses of stores, and may not:",
        `  ${SRC}/stores/a.ts, by`,
        `    ${SRC}/runs/a.ts:1`,
        `    ${SRC}/runs/b.ts:1`,
        `  ${SRC}/stores/b.ts, by`,
        `    ${SRC}/runs/a.ts:2`,
        "runs: 2 of another part's files used, by 3 imports",
      ]),
    );
    expect(lines).toHaveLength(7);
  });
});

describe("a row that's too high, among others", () => {
  it("is said by its own pair's files alone", () => {
    // Arrange
    const looked = lookedOver(
      [],
      importOf("runs/a.ts", 1, "stores/a.ts"),
      importOf("runs/a.ts", 2, "stores/b.ts"),
      importOf("runs/a.ts", 3, "stores/c.ts"),
      importOf("slices/a.ts", 1, "stores/a.ts"),
    );
    const rows = rowsOf(["runs", "stores", 3], ["slices", "stores", 2]);

    // Act
    const { lines } = subjectsReport({ ...looked, gone: [] }, rows, []);

    // Assert
    expect(lines).toStrictEqual([
      `✗ slices uses 1 file of stores, below the 2 of ${LIST}: \`pnpm lists:today\` lowers it`,
      "subject-uses ✗: 1 to put right, of 0 files",
    ]);
  });
});

describe("the imports it's given", () => {
  it("are put by file, then line, whatever order the lint gave them in", () => {
    // Act
    const { found } = lookedOver(
      [],
      importOf("runs/a.ts", 10, "stores/a.ts"),
      importOf("runs/b.ts", 1, "stores/a.ts"),
      importOf("runs/a.ts", 2, "stores/a.ts"),
    );

    // Assert
    expect(found.map(({ file, line }) => [file, line])).toStrictEqual([
      [`${SRC}/runs/a.ts`, 2],
      [`${SRC}/runs/a.ts`, 10],
      [`${SRC}/runs/b.ts`, 1],
    ]);
  });

  it("count for nothing where either file is nobody's, which is said by itself", () => {
    // Act
    const { found, nobodys } = lookedOver(
      ["new/a.ts"],
      importOf("new/a.ts", 1, "stores/a.ts"),
      importOf("runs/a.ts", 1, "new/a.ts"),
    );

    // Assert
    expect({ found, nobodys }).toStrictEqual({ found: [], nobodys: [`${SRC}/new/a.ts`] });
  });
});

describe("what stops the counting", () => {
  it("is a file that's nobody's and one that's given on, as many of each, each said where to put right", () => {
    // Arrange
    const given = { ...importOf("runs/a.ts", 4, "stores/a.ts"), isPassedOn: true };
    const looked = lookedOver(["new/a.ts"], given);

    // Act
    const report = subjectsReport({ ...looked, gone: [] }, [], []);

    // Assert
    expect(report).toStrictEqual({
      exit: 2,
      counts: [],
      lines: [
        `✗ ${SRC}/new/a.ts: nobody's, so what it may use isn't decided: name its part in HOLDS, in packages/limits/src/partRules/subjects/holds.ts`,
        `✗ ${SRC}/runs/a.ts:4: gives on ${SRC}/stores/a.ts, which is of stores, and runs may not use it: whoever takes it from here would be counted wrong, so have them take it from there`,
        "subject-uses ✗: not counted till each file is a part's, and none gives on another's",
      ],
    });
  });
});
