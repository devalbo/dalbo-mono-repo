import { chmodSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { defaultBranded } from "dalbo-brands";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { rowsOf } from "#tests/helpers/cases/recordBySql.ts";
import { madeUpRepo, RAN, REPO, withItsScripts } from "#tests/helpers/cases/madeUpRepo.ts";
import { started, suiteIn, textAt } from "#tests/helpers/cases/realSuites.ts";
import { aHome, aHomeUnset } from "#tests/helpers/underHome.ts";

/** cl-rp1's cases 20 and 65 of slice-031h2, marked P: the repo's own commands, and a home they can't write in. */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const aHomeNobodyCanWriteIn = () => {
  const home = aHomeUnset();
  mkdirSync(join(home, ".dalbo"));
  chmodSync(join(home, ".dalbo"), 0o500);
  return home;
};
const PRESET = join(REPO, "packages", "vitest-preset", "bin");

describe("20: a ~/.dalbo that can't be written", () => {
  it("fails the suite, naming the folder, and runs no test", async () => {
    // Arrange
    const [home, { made }] = [aHomeNobodyCanWriteIn(), madeUpRepo()];

    // Act
    const its = suiteIn(home, made, ["run", "one"], {});
    const exit = await its.ended;

    // Assert
    expect(exit).toBe(1);
    expect(its.wrote()).toContain(join(home, ".dalbo", "machine"));
    expect(textAt(made, RAN)).toBe("");
  });

  it.each([
    ["pnpm dead-code, which is knip", "deadCode.ts", `"knipVersion"`],
    ["pnpm tests:list", "testsList.ts", "leaves a word"],
  ])("stops %s from nothing: it loads the configs, and runs no suite", async (_name, bin, says) => {
    // Arrange
    const [home, { root, made }] = [aHomeNobodyCanWriteIn(), madeUpRepo()];

    // Act
    const its = started(home, root, [process.execPath, join(PRESET, bin), root], {});
    const exit = await its.ended;

    // Assert
    expect([exit, its.wrote()]).toStrictEqual([0, expect.stringContaining(says)]);
    expect(textAt(made, RAN)).toBe("");
  });
});

const scriptSchema = defaultBranded("RepoScript", z.string()).schema();
const scriptsSchema = z.object({
  scripts: z.object({
    "check:direct": scriptSchema,
    quick: scriptSchema,
    e2e: scriptSchema,
    stress: scriptSchema,
  }),
});
const MANIFEST = readFileSync(join(REPO, "package.json"), "utf8");
const { scripts } = scriptsSchema.parse(JSON.parse(MANIFEST));
/** Three of the six are `dalbo check`'s for a step, which starts what `check:direct` starts (slice-003a4, Design 7). */
const COMMANDS = {
  check: `${scripts["check:direct"]} --before review`,
  "check:all": `${scripts["check:direct"]} --before main`,
  quick: scripts.quick,
  daily: `${scripts["check:direct"]} --before next-day`,
  e2e: scripts.e2e,
  stress: scripts.stress,
};
const RUNS = `select command, who, purpose, branch, "commit", uncommitted, endedAt is not null as over from check_runs`;
const SUITES =
  "select suites.package, check_runs.command from suites join check_runs on suites.run = check_runs.id";
const SAID = {
  branch: "slice-043-made-up",
  commit: "0123456789abcdef0123456789abcdef01234567",
  uncommitted: 1,
  over: 1,
};

/** Said by each suite as it starts. A command that started none says why in its place, and the whole of that is shown. */
const A_SUITE_BEGAN = "workers for small made:unit";

/** How each ends here is what its made-up moon makes of it: that leaves no report, so a check can't pass, and runs none of what `quick` asks for, which ends 2 for that too. */
describe("65: the six commands, as package.json has them, with a git and a moon that stand in", () => {
  it.each<[keyof typeof COMMANDS, 1 | 2, 0 | 1 | 2]>([
    ["check", 1, 1],
    ["check:all", 1, 1],
    ["quick", 1, 2],
    ["daily", 2, 0],
    ["e2e", 1, 0],
    ["stress", 1, 0],
  ])("%s makes one run's row, and every suite it starts is in it", async (name, many, ends) => {
    // Arrange
    const [home, { root, standIns }] = [aHome(), withItsScripts()];
    const purpose = "the candidate of slice-043";
    const env = { PATH: standIns, DALBO_CLANKER: "cl-ops1", DALBO_CHECK_FOR: purpose };

    // Act
    const its = started(home, root, ["/bin/sh", "-c", COMMANDS[name]], env);
    const exit = await its.ended;

    // Assert
    expect([exit, its.wrote()]).toStrictEqual([ends, expect.stringContaining(A_SUITE_BEGAN)]);
    expect(rowsOf(home, RUNS)).toStrictEqual([{ command: name, who: "cl-ops1", purpose, ...SAID }]);
    expect(rowsOf(home, SUITES)).toStrictEqual(
      Array.from({ length: many }, () => ({ package: "made", command: name })),
    );
  });

  it("has nobody and nothing it's for, where neither variable is set", async () => {
    // Arrange
    const [home, { root, standIns }] = [aHome(), withItsScripts()];

    // Act
    const its = started(home, root, ["/bin/sh", "-c", COMMANDS.check], { PATH: standIns });
    const exit = await its.ended;

    // Assert
    expect([exit, its.wrote()]).toStrictEqual([1, expect.stringContaining(A_SUITE_BEGAN)]);
    expect(rowsOf(home, RUNS)).toStrictEqual([
      { command: "check", who: null, purpose: null, ...SAID },
    ]);
  });
});
