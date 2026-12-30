import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { shownWords } from "dalbo-brands";
import { describe, expect, it, vi } from "vitest";
import { loadedFor, ONLY_LISTS, RUN_HAS } from "#src/pool/loadedFor.ts";
import { THIS_HOST } from "#src/pool/host.ts";
import { everyPackageWithWorkers, withWorkers, withWorkersOf } from "#src/pool/withWorkers.ts";
import { everyPackageConfig } from "#src/index.ts";
import { packageRootSchema } from "#src/preset.ts";
import { CONFIG, hostWith, packageIn, RULES } from "#tests/helpers/hosts.ts";

/** One run of every package from the root (slice-031h2, Design 7), and this process as a run has it. */

const rootOf = (root: ReturnType<typeof packageIn>) =>
  packageRootSchema.parse(join(root, "..", ".."));

describe("a run of every package's tests, from the root", () => {
  it("asks once for them all, by the files they have", () => {
    // Arrange
    const { host, suiteStarting } = hostWith({});
    const root = packageIn(RULES);
    mkdirSync(join(root, "tests"));
    writeFileSync(join(root, "vitest.config.ts"), "");
    for (const file of ["a.test.ts", "b.test.ts"]) writeFileSync(join(root, "tests", file), "");

    // Act
    const config = everyPackageWithWorkers(rootOf(root), host);
    const itsOwn = withWorkersOf(host)(root, "unit", CONFIG);

    // Assert
    expect(config).toMatchObject({
      plugins: [{ name: "dalbo:progress" }],
      test: { projects: [{ root, test: { name: "dalbo" } }], maxWorkers: 2 },
    });
    expect(itsOwn.test?.maxWorkers).toBe(2);
    expect(suiteStarting.mock.calls).toMatchObject([
      [{ workspace: "a-repo", tests: "unit", most: 2 }],
    ]);
  });

  it("is its projects alone where it's only listed", () => {
    // Arrange
    const { host } = hostWith({ env: { [ONLY_LISTS]: "1" } });

    // Act, Assert
    expect(everyPackageWithWorkers(rootOf(packageIn()), host)).toStrictEqual({
      test: { projects: [] },
    });
  });
});

describe("the root's own config", () => {
  it("is a run of every package, with this run's one worker inside a test", () => {
    // Arrange
    const root = rootOf(packageIn());

    // Act
    const { test } = everyPackageConfig(root);

    // Assert
    expect(test).toMatchObject({ projects: [], maxWorkers: 1 });
    expect(Object.keys({ ...test }).toSorted()).toStrictEqual([
      "maxWorkers",
      "projects",
      "reporters",
    ]);
  });
});

describe("this process, as a run has it", () => {
  it("says its line on stderr, and does what's last as the process ends", () => {
    // Arrange
    const written = vi.spyOn(process.stderr, "write").mockReturnValue(true);
    const once = vi.spyOn(process, "once").mockReturnValue(process);
    const last = vi.fn<() => void>();

    // Act
    THIS_HOST.say(shownWords("4 of 13 workers"));
    THIS_HOST.atExit(last);
    const said = [written.mock.calls, once.mock.calls];
    vi.restoreAllMocks();

    // Assert
    expect(said).toStrictEqual([[["4 of 13 workers\n"]], [["exit", last]]]);
  });

  it("tells what it starts, and its own next config, what it has", () => {
    // Arrange
    vi.stubEnv(RUN_HAS, "");

    // Act
    THIS_HOST.tell("412 4");
    const told = [process.env[RUN_HAS], THIS_HOST.env[RUN_HAS]];
    vi.unstubAllEnvs();

    // Assert
    expect(told).toStrictEqual(["412 4", "412 4"]);
  });

  it("is inside a run already, here, so it asks for nothing", () => {
    // Act
    const config = withWorkers(packageIn(), "unit", CONFIG);

    // Assert
    expect([loadedFor(THIS_HOST), config.test?.maxWorkers]).toStrictEqual(["inside", 1]);
  });
});
