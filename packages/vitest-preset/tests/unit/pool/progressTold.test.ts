import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { startVitest } from "vitest/node";
import { LONGEST_LIMIT_MS, PROGRAM_LIMIT_MS, type Running } from "#src/inTests/programLimit.ts";
import { tempFolder } from "#src/inTests/tempFolders.ts";
import { progressReporter, progressTold, type Told } from "#src/pool/progressTold.ts";

/** How far a suite has got, as a real Vitest tells it, started here (slice-031h2, Design 12). */

const TESTS = `import { expect, it } from "vitest";
it("one", () => { expect(1).toBe(1); });
it("long", async ({ annotate }) => { await annotate("1 of 2"); await annotate("2 of 2"); });
`;

const toldWith = (given: Partial<Told>) => {
  const progressed = vi.fn<Told["progressed"]>();
  const waitsForPerson = vi.fn<Told["waitsForPerson"]>();
  const told: Told = {
    progressed,
    waitsForPerson,
    workers: 1,
    watching: false,
    stepped: false,
    ...given,
  };
  return { told, progressed, waitsForPerson };
};

/** A Vitest of one file of tests, its progress told to `told` by a plugin each project has. */
const ranWith = async (told: Told, hookTimeout: Running["timeout"]) => {
  const root = tempFolder("progress-");
  writeFileSync(join(root, "a.test.ts"), TESTS);
  const run = await startVitest(
    [],
    { root, config: false, watch: false, maxWorkers: 1, reporters: [{}], hookTimeout },
    { plugins: [progressTold(told), progressTold(told)] },
  );
  await run.close();
};

describe("a run's progress", () => {
  afterEach(() => {
    globalThis.dalboProgressTold = undefined;
  });

  it(
    "goes up by a part for the file read, each test, and each piece of a long one, told once",
    async () => {
      // Arrange
      const { told, progressed, waitsForPerson } = toldWith({});

      // Act
      await ranWith(told, PROGRAM_LIMIT_MS);

      // Assert
      const all = progressed.mock.calls.map(([now]) => now);
      expect(all[0]).toStrictEqual({ done: 0, of: 1, files: [] });
      expect(all.filter(({ done }) => done === 5)).toHaveLength(3);
      expect(all).toContainEqual({ done: 1, of: 3, files: ["a.test.ts"] });
      expect(all.at(-1)).toStrictEqual({ done: 5, of: 5, files: [] });
      expect(waitsForPerson).not.toHaveBeenCalled();
    },
    PROGRAM_LIMIT_MS,
  );

  it(
    "stops a run that Vitest let have more workers than it was given, naming both",
    async () => {
      // Arrange
      const { told, progressed } = toldWith({ workers: 0 });

      // Act, Assert
      await expect(ranWith(told, PROGRAM_LIMIT_MS)).rejects.toThrow(
        "this run was given 0 workers, and Vitest settled on 1",
      );
      expect(progressed).not.toHaveBeenCalled();
    },
    PROGRAM_LIMIT_MS,
  );
});

describe("a config that lets a hook have over two minutes", () => {
  afterEach(() => {
    globalThis.dalboProgressTold = undefined;
  });

  it(
    "is stopped, naming both, and two minutes themselves aren't",
    async () => {
      // Arrange
      const { told, progressed } = toldWith({});

      // Act, Assert
      await expect(ranWith(told, LONGEST_LIMIT_MS + 1)).rejects.toThrow(
        "a hook is let have 120001 ms, and the most is 120000",
      );
      expect(progressed).not.toHaveBeenCalled();
      await ranWith(told, LONGEST_LIMIT_MS);
      expect(progressed).toHaveBeenCalledWith({ done: 5, of: 5, files: [] });
    },
    PROGRAM_LIMIT_MS,
  );
});

describe("a run a person has open", () => {
  afterEach(() => {
    globalThis.dalboProgressTold = undefined;
  });

  it("waits for them once its round has ended, and not before", () => {
    // Arrange
    const { told, waitsForPerson } = toldWith({ watching: true });
    const reporter = progressReporter(told);
    void reporter.onTestRunStart?.([]);
    const before = waitsForPerson.mock.calls.length;

    // Act
    void reporter.onTestRunEnd?.([], [], "passed");

    // Assert
    expect([before, waitsForPerson.mock.calls.length]).toStrictEqual([0, 1]);
  });

  it("waits for them at every moment where it's stepped through", () => {
    // Arrange
    const { told, waitsForPerson } = toldWith({ watching: true, stepped: true });

    // Act
    void progressReporter(told).onTestRunStart?.([]);

    // Assert
    expect(waitsForPerson).toHaveBeenCalledTimes(1);
  });

  it("counts the coverage gathered as a part", () => {
    // Arrange
    const { told, progressed } = toldWith({});

    // Act
    void progressReporter(told).onCoverage?.({});

    // Assert
    expect(progressed.mock.calls).toStrictEqual([[{ done: 1, of: 1, files: [] }]]);
  });
});
