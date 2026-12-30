import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import {
  holdsSchema,
  type Subject,
  subjectSchema,
} from "#src/partRules/subjects/subjects.contract.ts";
import type { Words } from "#tests/helpers/written.ts";
import { checked, fileOf, HOLDS, LIST, listText, ranOver, SRC } from "./given.ts";

/** The rule in the plan's own words, and what no other test of it catches, by cl-rv1 (slice-049c, Designs 1, 3 and 4). */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const ALL = subjectSchema.options;
const OWN: readonly Subject[] = ["messages", "slices", "runs", "stores", "workspace"];

/** The program uses them all, each part the ground and the words, and the ground the words: said here again, and not read from `MAY_USE`. */
const ALLOWED: ReadonlySet<Words> = new Set([
  ...ALL.map((to) => `program ${to}`),
  ...OWN.flatMap((from) => [`${from} ground`, `${from} words`]),
  "ground words",
]);

const REFUSED = ALL.flatMap((from) =>
  ALL.filter((to) => to !== from && !ALLOWED.has(`${from} ${to}`)).map(
    (to) => `${from} uses ${to}`,
  ),
);

describe("the rule, as the plan says it", () => {
  it("is what's counted, pair by pair", async () => {
    // Arrange
    const files = Object.fromEntries(
      ALL.map((from) => [
        fileOf(from),
        ALL.map((to) => `import "${fileOf(to).replace("packages/dalbo/", "#")}";`).join("\n"),
      ]),
    );

    // Act
    const { counts } = await checked(files);

    // Assert
    expect(counts.map((count) => String(count.of)).toSorted()).toStrictEqual(REFUSED.toSorted());
  });
});

describe("a name that's imported, called something else, and given on", () => {
  it("is refused as any other that's given on", async () => {
    // Arrange
    const text = 'import { a as mine } from "#src/stores/a.ts";\nexport { mine as theirs };\n';

    // Act
    const { exit, counts, lines } = await checked({ [fileOf("runs")]: text });

    // Assert
    expect({ exit, counts }).toStrictEqual({ exit: 2, counts: [] });
    expect(lines[0]).toContain(`gives on ${fileOf("stores")}`);
  });
});

describe("a path that holds no file", () => {
  it("fails, and keeps the counts, since no use is left out of them", async () => {
    // Arrange
    const holds = holdsSchema.parse([...HOLDS, { path: `${SRC}/gone`, subject: "runs" }]);
    const files = {
      [fileOf("runs")]: 'import "#src/stores/a.ts";',
      [LIST]: listText(["runs", "stores", 1]),
    };

    // Act
    const { exit, counts } = await ranOver(files, [], holds);

    // Assert
    expect(exit).toBe(1);
    expect(counts.map((count) => count.of)).toStrictEqual(["runs uses stores"]);
  });
});
