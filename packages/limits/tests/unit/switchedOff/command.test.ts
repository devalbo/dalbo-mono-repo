import { describe, expect, it } from "vitest";
import { type ConfigAt, switchedOffRun, USAGE } from "#src/switchedOff/command.ts";
import { lintConfigSchema } from "#src/switchedOff/switchedOff.contract.ts";
import type { Argv, FolderPath } from "#src/report.ts";
import { type FakeFiles, fakePorts, fakePortsAt } from "#tests/helpers/fakePorts.ts";
import {
  type Fields,
  type Json,
  type Keeps,
  keptNowhere,
  type Words,
} from "#tests/helpers/written.ts";
import { APPROVAL } from "#tests/helpers/approval.ts";

/** switched-off-checks over a repo, git, the files and the configs' loading stood in (src/switchedOff/command.ts; slice-040). */

const A = "packages/a/src/a.ts";
const LIST = "switched-off-checks.approved.json";
const CONFIG = "oxlint.config.ts";
const HELD = { correctness: "error", suspicious: "error", pedantic: "error" };
const listText = (...rows: readonly Fields[]) => JSON.stringify({ approvedBy: [], rows });
const ROW = {
  kind: "lint-rule-off",
  rule: "no-eval",
  file: CONFIG,
  most: 1,
  why: "it's wrong here",
  approvedBy: APPROVAL,
};
const REPO = {
  [LIST]: listText(ROW),
  [A]: "export const a = 1;\n",
  [CONFIG]: 'export default { rules: { "no-eval": "off" } };\n',
};
const CONFIGS = { [CONFIG]: { categories: HELD, rules: { "no-eval": "off" } } };

/** Each config by its path, as its file would give it. */
type Configs = Readonly<Record<PropertyKey, Json>>;
type Asked = Parameters<ConfigAt>;
const configsOf =
  (configs: Configs, asked: Keeps<Asked>): ConfigAt =>
  (root, file) => {
    asked.push([root, file]);
    const loaded = new Map(Object.entries(configs)).get(file);
    return loaded === undefined
      ? Promise.reject(new Error("no such config"))
      : Promise.resolve(lintConfigSchema.safeParse(loaded));
  };
const run = (files: FakeFiles, configs: Configs) =>
  switchedOffRun(
    [],
    fakePortsAt(fakePorts(files, "git lists them"), keptNowhere()),
    configsOf(configs, keptNowhere()),
  );

const runWithNoGit = (argv: Argv) =>
  switchedOffRun(
    argv,
    fakePortsAt(fakePorts(REPO, "git can't"), keptNowhere()),
    configsOf(CONFIGS, keptNowhere()),
  );

describe("switched-off-checks, over a repo", () => {
  it("reads each package's code and the root's, and each oxlint config of ours, at the root given", async () => {
    // Arrange
    const roots: FolderPath[] = [];
    const asked: Asked[] = [];
    const hidden = "// @ts-ignore\n";
    const files = {
      ...REPO,
      "packages/a/bin/b.mjs": hidden,
      "root.cts": hidden,
      "packages/a/src/x/oxlint.json": "{}",
      ".oxlintrc.smells.json": "{}",
      // None of these is held.
      "archive/a.ts": hidden,
      "docs/checks/oxlint.json": "{}",
      "packages/a/README.md": hidden,
      "packages/a/src/oxlinted.json": "{}",
    };
    const configs = { ...CONFIGS, "packages/a/src/x/oxlint.json": {}, ".oxlintrc.smells.json": {} };

    // Act
    const report = await switchedOffRun(
      ["/a/repo"],
      fakePortsAt(fakePorts(files, "git lists them"), roots),
      configsOf(configs, asked),
    );

    // Assert
    expect(report.lines.map((line) => line.split(": ", 2).join(": "))).toStrictEqual([
      "✗ packages/a/bin/b.mjs:1: @ts-ignore",
      "✗ root.cts:1: @ts-ignore",
      "switched-off-checks ✗: 2 to put right. Found",
    ]);
    expect(roots).toStrictEqual(["/a/repo"]);
    expect(asked).toStrictEqual(Object.keys(configs).map((file) => ["/a/repo", file]));
  });

  it("passes what's listed, a rule turned off in a config with it", async () => {
    // Act, Assert
    await expect(run(REPO, CONFIGS)).resolves.toStrictEqual({
      exit: 0,
      counts: [{ of: "lint-rule-off no-eval", in: CONFIG, many: 1, needsApproval: true }],
      lines: [
        "switched-off-checks ✓: 1 approved: 1 lint-rule-off; and 0 @ts-expect-error in tests, each showing a type is refused",
      ],
    });
  });
});

describe("what switched-off-checks counts", () => {
  it("is all it found: what a row allows, what none can, and a refusal shown in a test, apart", async () => {
    // Arrange
    const test = "packages/a/tests/unit/a.test.ts";
    const files = {
      ...REPO,
      [A]: "// @ts-ignore\n// @ts-ignore\n",
      [test]: "// @ts-expect-error a string isn't one\n",
    };

    // Act
    const { exit, counts } = await run(files, CONFIGS);

    // Assert
    expect(exit).toBe(1);
    expect(counts).toStrictEqual([
      { of: "@ts-expect-error in tests", in: test, many: 1, needsApproval: false },
      { of: "@ts-ignore", in: A, many: 2, needsApproval: true },
      { of: "lint-rule-off no-eval", in: CONFIG, many: 1, needsApproval: true },
    ]);
  });
});

describe("a row with nothing to match", () => {
  const JSON_CONFIG = ".oxlintrc.smells.json";
  const files = { ...REPO, [LIST]: listText(ROW, { ...ROW, file: JSON_CONFIG }) };

  it("says its file isn't there, or that it is and has none, a JSON config's too", async () => {
    // Act, Assert
    const ran = await run(files, CONFIGS);
    expect(ran.lines[0]).toContain(`${JSON_CONFIG}: lint-rule-off no-eval: not there now`);

    // Act
    const there = await run({ ...files, [JSON_CONFIG]: "{}" }, { ...CONFIGS, [JSON_CONFIG]: {} });

    // Assert
    expect(there.lines[0]).toContain(
      `${JSON_CONFIG}: lint-rule-off no-eval: none that needs a row now`,
    );
  });
});

describe("a rule turned off in two places of one config", () => {
  const off = { rules: { "no-eval": "off" } };
  const configs = { [CONFIG]: { categories: HELD, ...off, overrides: [off] } };
  const said = async (text: Words) => {
    const ran = await run({ ...REPO, [LIST]: listText(), [CONFIG]: text }, configs);
    return ran.lines.slice(0, -1).map((line) => line.split(": ", 1)[0]);
  };

  it("is two, each at its own line, or both at the one that names it", async () => {
    // Arrange
    const twice = 'const a = { "no-eval": "off" };\nconst b = { "no-eval": "off" };\n';

    // Act, Assert
    await expect(said(twice)).resolves.toStrictEqual([`✗ ${CONFIG}:1`, `✗ ${CONFIG}:2`]);

    // Arrange
    const once = '\nconst off = { "no-eval": "off" };\nconst both = [off, off];\n';

    // Act, Assert
    await expect(said(once)).resolves.toStrictEqual([`✗ ${CONFIG}:2`, `✗ ${CONFIG}:2`]);
  });
});

/** Each ends 2, though all that's switched off is listed: what wasn't read is never taken as having nothing in it. */
describe("switched-off-checks, where something can't be read", () => {
  it.each([
    ["a file that doesn't parse", { ...REPO, [A]: "export const = 1;" }, CONFIGS, A],
    [
      "a config that can't be loaded",
      REPO,
      {},
      `${CONFIG}: not read as an oxlint config: it could`,
    ],
    [
      "a config with a word that's no level",
      REPO,
      { [CONFIG]: { categories: HELD, rules: { "no-eval": "of" } } },
      `${CONFIG}: not read as an oxlint config: rules no-eval`,
    ],
    [
      "a config that extends another",
      REPO,
      { [CONFIG]: { ...CONFIGS[CONFIG], extends: [{ rules: { "no-alert": "off" } }] } },
      `${CONFIG}: not read as an oxlint config: extends`,
    ],
    [
      "a rule its config's text doesn't name",
      { ...REPO, [CONFIG]: "export default { rules: others() };\n", [LIST]: listText() },
      CONFIGS,
      "it turns no-eval off, and its text doesn't name it",
    ],
  ])("says %s, and never passes", async (_name, files, configs, words) => {
    // Act
    const { exit, lines } = await run(files, configs);

    // Assert
    expect(exit).toBe(2);
    expect(lines[0]).toContain(words);
    expect(lines.at(-1)).toContain("switched-off-checks ✗");
  });
});

describe("the lint's categories", () => {
  it("fail where one is lowered, which was looked at", async () => {
    // Arrange
    const configs = {
      [CONFIG]: { ...CONFIGS[CONFIG], categories: { ...HELD, pedantic: "warn" } },
    };

    // Act
    const { exit, lines, counts } = await run(REPO, configs);

    // Assert
    expect(exit).toBe(1);
    expect(lines[0]).toContain("pedantic is at warn");
    expect(counts.map((count) => count.of)).toContain("category-lowered/pedantic");
    expect(lines.at(-1)).toContain("switched-off-checks ✗");
  });

  it("are held in the root's own config alone", async () => {
    // Arrange
    const other = ".oxlintrc.smells.json";
    const configs = { ...CONFIGS, [other]: { categories: { pedantic: "off" } } };

    // Act, Assert
    await expect(run({ ...REPO, [other]: "{}" }, configs)).resolves.toMatchObject({ exit: 0 });
  });
});

describe("switched-off-checks, refused before it reads the code", () => {
  const { [CONFIG]: _config, ...noConfig } = REPO;
  it.each([
    ["no list", { [A]: "", [CONFIG]: "" }, `✗ ${LIST}: not there`],
    ["a list that isn't JSON", { ...REPO, [LIST]: "{" }, `✗ ${LIST}: not JSON`],
    [
      "a list with a row twice",
      { ...REPO, [LIST]: listText(ROW, { ...ROW, most: 2 }) },
      `✗ ${LIST}: not as it should be: rows.1 ${CONFIG}: lint-rule-off no-eval is listed twice, at 1 and at 2: each once`,
    ],
    ["no config at the root", noConfig, `✗ ${CONFIG}: not there, and its categories are held`],
  ])("says %s", async (_name, files, line) => {
    // Act, Assert
    await expect(run(files, CONFIGS)).resolves.toStrictEqual({
      exit: 2,
      counts: [],
      lines: [line],
    });
  });

  it("says its usage when given more than a root, and when git can't list the files", async () => {
    // Act, Assert
    await expect(runWithNoGit(["a", "b"])).resolves.toStrictEqual({
      exit: 2,
      counts: [],
      lines: [USAGE],
    });
    await expect(runWithNoGit([])).resolves.toStrictEqual({
      exit: 2,
      counts: [],
      lines: ["✗ git couldn't list the root's files"],
    });
  });
});
