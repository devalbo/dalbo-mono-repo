import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { checked, fileOf, LIST, listText, SRC } from "./given.ts";

/** subject-uses over a made-up dalbo: what's counted, held to the list (slice-049c, Designs 2, 3 and 5). */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const USES = 'import "#src/stores/a.ts";';
const RUNS = fileOf("runs");
const STORES = fileOf("stores");
const OTHER_RUNS = `${SRC}/runs/b.ts`;

describe("the files a part uses and may not", () => {
  it("are none, and it passes", async () => {
    // Act
    const report = await checked({});

    // Assert
    expect(report).toStrictEqual({
      exit: 0,
      counts: [],
      lines: [
        "subject-uses ✓: 25 files, 0 used by a part that may not, in 0 pairs, each as its row has it",
      ],
    });
  });

  it.each([
    ["by two lines of one file", { [RUNS]: `${USES}\n${USES}` }],
    ["by a file that's been split in two", { [RUNS]: USES, [OTHER_RUNS]: USES }],
    ["by a file whose name ends in .mts", { [`${SRC}/runs/b.mts`]: USES }],
  ])("count once where they're used %s", async (_how, files) => {
    // Act
    const { exit, counts } = await checked({ ...files, [LIST]: listText(["runs", "stores", 1]) });

    // Assert
    expect(exit).toBe(0);
    expect(counts).toStrictEqual([
      { of: "runs uses stores", in: STORES, many: 1, needsApproval: true },
    ]);
  });

  it("count once for each part that uses one", async () => {
    // Act
    const { exit, counts } = await checked({
      [RUNS]: USES,
      [fileOf("slices")]: USES,
      [LIST]: listText(["runs", "stores", 1], ["slices", "stores", 1]),
    });

    // Assert
    expect(exit).toBe(0);
    expect(counts.map(({ of }) => of)).toStrictEqual(["runs uses stores", "slices uses stores"]);
  });
});

describe("a pair that isn't as its row has it", () => {
  const TWO = {
    [`${SRC}/stores/b.ts`]: "",
    [RUNS]: `${USES}\nimport "#src/stores/b.ts";`,
    [OTHER_RUNS]: USES,
  };

  it("fails over it, naming each import by file and line", async () => {
    // Act
    const { exit, lines } = await checked({ ...TWO, [LIST]: listText(["runs", "stores", 1]) });

    // Assert
    expect(exit).toBe(1);
    expect(lines).toStrictEqual([
      `✗ runs uses 2 files of stores, past the 1 of ${LIST}: what two parts need goes to the ground, or the program hands it over`,
      `  ${RUNS}:1: uses ${STORES}`,
      `  ${RUNS}:2: uses ${SRC}/stores/b.ts`,
      `  ${OTHER_RUNS}:1: uses ${STORES}`,
      "subject-uses ✗: 1 to put right, of 27 files",
    ]);
  });

  it("fails with no row", async () => {
    // Act
    const { exit, lines } = await checked({ [RUNS]: USES });

    // Assert
    expect(exit).toBe(1);
    expect(lines[0]).toMatch(/^✗ runs uses 1 file of stores, with no row in subject-uses/u);
  });

  it.each([
    [3, "2 files"],
    [9, "2 files"],
  ])("fails under a row of %i, and says what lowers it", async (most, files) => {
    // Act
    const { exit, lines } = await checked({ ...TWO, [LIST]: listText(["runs", "stores", most]) });

    // Assert
    expect(exit).toBe(1);
    expect(lines[0]).toBe(
      `✗ runs uses ${files} of stores, below the ${String(most)} of ${LIST}: \`pnpm lists:today\` lowers it`,
    );
  });
});
