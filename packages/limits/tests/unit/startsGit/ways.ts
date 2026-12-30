import type { GitUse } from "#src/startsGit/startsGit.contract.ts";
import type { Words } from "#tests/helpers/written.ts";

/** Each way to git that starts-git's design names, with what's found of it, and what isn't one (slice-066, Design 8). */

/** What a file has in it, and each thing that's found there. */
export type Way = readonly [text: Words, found: readonly GitUse["is"][]];

/** What begins a piece put into a template. */
const PUT = "${";
const PACKAGE = "dalbo-version-control-git";

export const BY_NAME: readonly Way[] = [
  ['spawn("git", ["status"]);', ["name"]],
  ['const TOOL = "git";', ["name"]],
  ["const TOOL = `git`;", ["name"]],
  ['spawn("/usr/bin/git", []);', ["name"]],
  [`spawn(\`${PUT}folder}/git\`, []);`, ["name"]],
  [String.raw`spawn("C:\\Git\\bin\\git.exe", []);`, ["name"]],
  ['type Tool = "git" | "moon";', ["name"]],
  ['if (system.shown === "git") go();', ["name"]],
];

export const BY_KEY: readonly Way[] = [
  ["const letters = { git: 3 }[system.shown] ?? 1;", ["key"]],
  ['const letters = { "git": 3 };', ["name"]],
  ['const letters = { ["git"]: 3 };', ["name"]],
  ["const letters = { git };", ["key"]],
  ["interface Letters { readonly git: Count }", ["key"]],
];

export const BY_ITS_FILES: readonly Way[] = [
  ['readFileSync(".git");', ["files"]],
  ['readFileSync("../.git/HEAD");', ["files"]],
  [`readFileSync(\`${PUT}root}/.git/config\`);`, ["files"]],
  ['join(folder, "commondir");', ["files"]],
  ['join(folder, "packed-refs");', ["files"]],
];

export const BY_ANY_PROGRAM: readonly Way[] = [
  ['import { execSync } from "node:child_process";', ["any-program"]],
  ['import { exec as run } from "child_process";', ["any-program"]],
  ['import * as programs from "node:child_process";', ["any-program"]],
  ['import programs from "node:child_process";', ["any-program"]],
  ['const programs = await import("node:child_process");', ["any-program"]],
  ['const programs = require("node:child_process");', ["any-program"]],
  ['export * from "node:child_process";', ["any-program"]],
  ['programs["execSync"](line);', ["any-program"]],
  ["spawn(tool, [], { shell: true });", ["any-program"]],
  ["spawn(tool, [], { shell });", ["any-program"]],
  ['spawn(tool, [], { "shell": where });', ["any-program"]],
  ['spawn("sh", ["-c", line]);', ["any-program"]],
  ['spawn("/bin/zsh", ["-c", line]);', ["any-program"]],
  ['spawn("dash", ["-c", line]);', ["any-program"]],
  ['spawn("ksh", ["-c", line]);', ["any-program"]],
  ['spawn("fish", ["-c", line]);', ["any-program"]],
  ['spawn("pwsh", ["-c", line]);', ["any-program"]],
];

export const BY_ITS_PACKAGE: readonly Way[] = [
  [`import { gitHistory } from "${PACKAGE}";`, ["package"]],
  [`import type { Runner } from "${PACKAGE}";`, ["package"]],
  [`import { commitByFiles } from "${PACKAGE}/node";`, ["package"]],
  ['import { gitHistory } from "../../version-control-git/src/index.ts";', ["package"]],
  [`const git = await import("${PACKAGE}");`, ["package"]],
  [`const git = require("${PACKAGE}");`, ["package"]],
  [`const at = import.meta.resolve("${PACKAGE}");`, ["package"]],
  [`const git = createRequire(import.meta.url)("${PACKAGE}");`, ["package"]],
  ['new URL("../../version-control-git/src/index.ts", import.meta.url);', ["package"]],
];

/** One that's given on is said for each. */
export const GIVEN_ON: readonly Way[] = [
  [`export { gitHistory } from "${PACKAGE}";`, ["given-on", "package"]],
  [`export * from "${PACKAGE}";`, ["given-on", "package"]],
  [`import { gitHistory } from "${PACKAGE}";\nexport { gitHistory };`, ["package", "given-on"]],
  [
    `import { gitHistory as history } from "${PACKAGE}";\nexport { history as versions };`,
    ["package", "given-on"],
  ],
];

export const NOT_GIT: readonly Way[] = [
  ['throw new Error("git failed: it says why");', []],
  [`say(\`git ${PUT}words} failed\`);`, []],
  ['const file = ".gitignore";', []],
  ["const IS_GIT = /^git$/u;", []],
  ["const git = asked();", []],
  ["const { git } = asked();", []],
  ["const it = { [git]: 3 };", []],
  ["const many = 3;", []],
  ['import { spawn, execFile } from "node:child_process";', []],
  ["spawn(tool, [], { shell: false });", []],
  ["const all = { ...rest };", []],
  ['import { type History } from "dalbo-version-control";', []],
  ['export { type History } from "dalbo-version-control";', []],
  ["const one = 1;\nexport { one };", []],
  ["export const one = 1;", []],
  ["const it = require;\nrequire();", []],
];
