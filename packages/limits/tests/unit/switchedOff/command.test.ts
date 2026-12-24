import { describe, expect, it } from "vitest";
import { type ConfigAt, switchedOffRun, USAGE } from "../../../src/switchedOff/command.ts";
import type { FolderPath } from "../../../src/report.ts";
import { fakePorts, fakePortsAt } from "../../helpers/fakePorts.ts";

/** switched-off-checks over a repo, git, the files and the configs' loading stood in (src/switchedOff/command.ts; slice-040). */

const A = "packages/a/src/a.ts";
const LIST = "switched-off-checks.approved.json";
const CONFIG = "oxlint.config.ts";
const HELD = { correctness: "error", suspicious: "error", pedantic: "error" };
const listText = (...approved: readonly object[]) => JSON.stringify({ approved });
const ROW = {
  kind: "lint-rule-off",
  rule: "no-eval",
  file: CONFIG,
  count: 1,
  why: "it's wrong here",
  approvedBy: "devalbo, for the tests",
};
const REPO = {
  [LIST]: listText(ROW),
  [A]: "export const a = 1;\n",
  [CONFIG]: 'export default { rules: { "no-eval": "off" } };\n',
};
const CONFIGS = { [CONFIG]: { categories: HELD, rules: { "no-eval": "off" } } };

const configsOf =
  (configs: object, asked: unknown[] = []): ConfigAt =>
  (root, file) => {
    asked.push([root, file]);
    const loaded: unknown = new Map<unknown, unknown>(Object.entries(configs)).get(file);
    return loaded === undefined
      ? Promise.reject(new Error("no such config"))
      : Promise.resolve(loaded);
  };
const run = (files: object, configs: object = CONFIGS) =>
  switchedOffRun([], fakePortsAt(fakePorts(files)), configsOf(configs));

const runWithNoGit = (argv: readonly unknown[]) =>
  switchedOffRun(argv, fakePortsAt(fakePorts(REPO, "git can't")), configsOf(CONFIGS));

describe("switched-off-checks, over a repo", () => {
  it("reads each package's code and the root's, and each oxlint config of ours, at the root given", async () => {
    const roots: FolderPath[] = [];
    const asked: unknown[] = [];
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
    const report = await switchedOffRun(
      ["/a/repo"],
      fakePortsAt(fakePorts(files), roots),
      configsOf(configs, asked),
    );
    expect(report.lines.map((line) => line.split(": ", 2).join(": "))).toEqual([
      "✗ packages/a/bin/b.mjs:1: @ts-ignore",
      "✗ root.cts:1: @ts-ignore",
      "switched-off-checks ✗: 2 to put right. Found",
    ]);
    expect(roots).toEqual(["/a/repo"]);
    expect(asked).toEqual(Object.keys(configs).map((file) => ["/a/repo", file]));
  });

  it("passes what's listed, a rule turned off in a config with it", async () => {
    expect(await run(REPO)).toEqual({
      passed: true,
      lines: [
        "switched-off-checks ✓: 1 approved: 1 lint-rule-off; and 0 @ts-expect-error in tests, each showing a type is refused",
      ],
    });
  });
});

describe("a row with nothing to match", () => {
  const JSON_CONFIG = ".oxlintrc.smells.json";
  const files = { ...REPO, [LIST]: listText(ROW, { ...ROW, file: JSON_CONFIG }) };

  it("says its file isn't there, or that it is and has none, a JSON config's too", async () => {
    expect((await run(files)).lines[0]).toContain(
      `${JSON_CONFIG}: lint-rule-off no-eval: not there now`,
    );
    const there = await run({ ...files, [JSON_CONFIG]: "{}" }, { ...CONFIGS, [JSON_CONFIG]: {} });
    expect(there.lines[0]).toContain(
      `${JSON_CONFIG}: lint-rule-off no-eval: none that needs a row now`,
    );
  });
});

describe("a rule turned off in two places of one config", () => {
  const off = { rules: { "no-eval": "off" } };
  const configs = { [CONFIG]: { categories: HELD, ...off, overrides: [off] } };
  const said = async (text: unknown) =>
    (await run({ ...REPO, [LIST]: listText(), [CONFIG]: text }, configs)).lines
      .slice(0, -1)
      .map((line) => line.split(": ", 1)[0]);

  it("is two, each at its own line, or both at the one that names it", async () => {
    const twice = 'const a = { "no-eval": "off" };\nconst b = { "no-eval": "off" };\n';
    expect(await said(twice)).toEqual([`✗ ${CONFIG}:1`, `✗ ${CONFIG}:2`]);
    const once = '\nconst off = { "no-eval": "off" };\nconst both = [off, off];\n';
    expect(await said(once)).toEqual([`✗ ${CONFIG}:2`, `✗ ${CONFIG}:2`]);
  });
});

/** Each fails, though all that's switched off is listed. */
describe("switched-off-checks, with something not as it should be", () => {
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
    [
      "a category lowered",
      REPO,
      { [CONFIG]: { ...CONFIGS[CONFIG], categories: { ...HELD, pedantic: "warn" } } },
      "pedantic is at warn",
    ],
  ])("says %s, and never passes", async (_name, files, configs, words) => {
    const { passed, lines } = await run(files, configs);
    expect(passed).toBe(false);
    expect(lines[0]).toContain(words);
    expect(lines.at(-1)).toContain("switched-off-checks ✗");
  });

  it("holds the categories of the root's own config alone", async () => {
    const other = ".oxlintrc.smells.json";
    const configs = { ...CONFIGS, [other]: { categories: { pedantic: "off" } } };
    expect(await run({ ...REPO, [other]: "{}" }, configs)).toMatchObject({ passed: true });
  });
});

describe("switched-off-checks, refused before it reads the code", () => {
  const { [CONFIG]: _config, ...noConfig } = REPO;
  it.each([
    ["no list", { [A]: "", [CONFIG]: "" }, `✗ ${LIST}: not there`],
    ["a list that isn't JSON", { ...REPO, [LIST]: "{" }, `✗ ${LIST}: not JSON`],
    [
      "a list with a row twice",
      { ...REPO, [LIST]: listText(ROW, { ...ROW, count: 2 }) },
      `✗ ${LIST}: not as it should be: approved.1 ${CONFIG}: lint-rule-off no-eval is listed twice, at 1 and at 2: each once`,
    ],
    ["no config at the root", noConfig, `✗ ${CONFIG}: not there, and its categories are held`],
  ])("says %s", async (_name, files, line) => {
    expect(await run(files)).toEqual({ passed: false, lines: [line] });
  });

  it("says its usage when given more than a root, and when git can't list the files", async () => {
    expect(await runWithNoGit(["a", "b"])).toEqual({ passed: false, lines: [USAGE] });
    expect((await runWithNoGit([])).lines).toEqual(["✗ git couldn't list the root's files"]);
  });
});
