import { spawnSync } from "node:child_process";
import { mkdirSync, realpathSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tempFolder } from "dalbo-vitest-preset";
import { beforeAll, describe, expect, it } from "vitest";

/**
 * QUAL-06 (slice-041): the stores are compared as a scenario ends, by the very step files the scenarios have, taken from
 * their own config. Turned off, or left out of that list, every scenario would still pass: tried on slice-031d, all 80 of 80.
 */

const HERE = realpathSync(import.meta.dirname);
const REPO = HERE.slice(0, HERE.indexOf("/packages/"));
const DALBO = join(REPO, "packages", "dalbo");

const CONFIG = `import { join } from "node:path";
import { featureTags, settingsOf, tagsOfFeatures } from "dalbo-vitest-preset";
import { parseGherkin, quickpickle } from "quickpickle";
import scenarios from ${JSON.stringify(join(DALBO, "vitest.scenarios.config.ts"))};
const parse = (text) => parseGherkin(text, false);
const { test } = scenarios.test.projects.find((one) => one.test.env.DALBO_FEATURE_STORE === "all-together");
const whole = (file) => (file.startsWith("tests/") ? join(${JSON.stringify(DALBO)}, file) : file);
export default settingsOf(import.meta.dirname, {
  projects: [{
    plugins: [quickpickle({ stepTimeout: 60_000 }), featureTags(parse)],
    test: {
      ...test,
      tags: tagsOfFeatures(join(import.meta.dirname, "features"), parse),
      include: ["features/*.feature"],
      exclude: [],
      setupFiles: [...test.setupFiles.map(whole), "./changed.ts"],
    },
  }],
});
`;

/** By hand, in the JSON store alone, and not said by `rowsPutIn`, as a fault of dalbo's wouldn't be. */
const CHANGED = `import { globSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { Then } from "quickpickle";
const was = '"sliceName":"weather"';
Then("the JSON store alone has it named {string}", (world, name) => {
  const changed = globSync("**/store/**/*.jsonl", { cwd: world.folder }).filter((file) => {
    const text = readFileSync(join(world.folder, file), "utf8");
    if (text.includes(was)) writeFileSync(join(world.folder, file), text.replaceAll(was, '"sliceName":"' + name + '"'));
    return text.includes(was);
  });
  if (changed.length !== 1) throw new Error("not in one log: " + changed.length);
});
`;

const FEATURE = `Feature: the stores as a scenario ends
Scenario: left alike
  Given the store is the set's
  When I run "pnpm dalbo slice add --name weather --author devalbo"
  Then it exits 0

Scenario: one changed
  Given the store is the set's
  When I run "pnpm dalbo slice add --name weather --author devalbo"
  Then it exits 0
  And the JSON store alone has it named "wuthers"
`;

/** Each scenario run by itself, so an exit says how that one ended. */
const endOf = (root: string, scenario: string) => {
  const { status, stdout, stderr } = spawnSync(
    join(REPO, "node_modules", ".bin", "vitest"),
    ["run", "-t", scenario],
    { cwd: root, encoding: "utf8", env: { ...process.env, NO_COLOR: "1" } },
  );
  return { exit: status, printed: `${stdout}${stderr}` };
};

describe("the stores, as a scenario on all of them ends", () => {
  let root = "";
  beforeAll(() => {
    // A folder deeper: Vitest lists the folder above its root, and the temp folder may hold very many.
    root = join(realpathSync(tempFolder("dalbo-compared-")), "repo");
    mkdirSync(join(root, "features"), { recursive: true });
    const files = {
      "package.json": `{ "name": "compared", "type": "module", "coverageMinimum": 100 }`,
      "vitest.config.ts": CONFIG,
      "changed.ts": CHANGED,
      "features/a.feature": FEATURE,
    };
    for (const [path, text] of Object.entries(files)) writeFileSync(join(root, path), text);
    symlinkSync(join(DALBO, "node_modules"), join(root, "node_modules"));
  });

  it("pass it where they're alike", () => {
    const { exit, printed } = endOf(root, "left alike");
    expect(printed).toMatch(/Tests +1 passed/u);
    expect(exit).toBe(0);
  });

  it("fail it where one alone was changed, though each step passed, and say which row", () => {
    const { exit, printed } = endOf(root, "one changed");
    expect(printed).toMatch(/Tests +1 failed/u);
    expect(printed).toContain("the stores don't hold the same rows: 1 differs");
    expect(printed).toContain("wuthers");
    expect(exit).toBe(1);
  });
});
