import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { MAY_USE, type Subject, subjectSchema } from "#src/partRules/subjects/subjects.contract.ts";
import type { FakeFiles } from "#tests/helpers/fakePorts.ts";
import type { Words } from "#tests/helpers/written.ts";
import { checked, fileOf, HOLDS, ranOver } from "./given.ts";

/** Each pair of parts, and each way that one file can use another, by the real lint (slice-049c, Validation). */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const ALL = subjectSchema.options;
const isLetBy = (from: Subject, to: Subject): boolean => from === to || MAY_USE[from].includes(to);
const nameOf = (part: Subject): Words => fileOf(part).replace("packages/dalbo/", "#");

/** Every part's file, importing each other's, a line each. */
const EACH_OF_EACH: FakeFiles = Object.fromEntries(
  ALL.map((part) => [fileOf(part), ALL.map((to) => `import "${nameOf(to)}";`).join("\n")]),
);

describe("each pair of parts", () => {
  it("is counted where the one may not use the other, and let by where it may", async () => {
    // Arrange
    const refused = ALL.flatMap((from) =>
      ALL.filter((to) => !isLetBy(from, to)).map((to) => ({
        of: `${from} uses ${to}`,
        in: fileOf(to),
        many: 1,
        needsApproval: true,
      })),
    );

    // Act
    const { counts } = await checked(EACH_OF_EACH);

    // Assert
    expect(refused).toHaveLength(38);
    expect(new Set(counts.map((count) => JSON.stringify(count)))).toStrictEqual(
      new Set(refused.map((count) => JSON.stringify(count))),
    );
  });
});

const WAYS: readonly Words[] = [
  'import { a } from "#src/stores/a.ts";',
  'import type { A } from "#src/stores/a.ts";',
  'import "#src/stores/a.ts";',
  'import { a } from "../stores/a.ts";',
  'import type { A } from "./../stores/a.ts";',
  'await import("#src/stores/a.ts");',
  'await import("../stores/a.ts");',
  "await import(`../stores/a.ts`);",
  'type A = import("#src/stores/a.ts").A;',
  'type A = typeof import("../stores/a.ts");',
  'import a = require("../stores/a.ts");',
  '/// <reference path="../stores/a.ts" />',
];
const ON: readonly Words[] = [
  'export { a } from "#src/stores/a.ts";',
  'export type { A } from "../stores/a.ts";',
  'export * from "#src/stores/a.ts";',
  'export * as a from "#src/stores/a.ts";',
  'import { a } from "#src/stores/a.ts"; export { a };',
  'import type { A } from "#src/stores/a.ts"; export type { A };',
];

describe("a use of another part's file", () => {
  it("is counted however it's written", async () => {
    // Arrange
    const files = Object.fromEntries(
      WAYS.map((text, at) => [fileOf("runs").replace("a.ts", `${String(at)}.ts`), text]),
    );

    // Act
    const { lines } = await ranOver(files, ["--of", "runs"], HOLDS);

    // Assert
    expect(lines.filter((line) => line.startsWith("    "))).toHaveLength(WAYS.length);
  });

  it.each(ON)("is refused, with no count at all, where it's given on: %s", async (text) => {
    // Act
    const { exit, lines, counts } = await checked({ [fileOf("runs")]: text });

    // Assert
    expect({ exit, counts }).toStrictEqual({ exit: 2, counts: [] });
    expect(lines[0]).toMatch(
      /^✗ packages\/dalbo\/src\/runs\/a\.ts:1: gives on packages\/dalbo\/src\/stores\/a\.ts, which is of stores, and runs may not use it/u,
    );
  });

  it("is let by where it's given on, and may be used", async () => {
    // Act
    const { exit } = await checked({ [fileOf("runs")]: 'export * from "#src/ground/a.ts";' });

    // Assert
    expect(exit).toBe(0);
  });
});
