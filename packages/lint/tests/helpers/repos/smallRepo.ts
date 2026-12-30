import { execFile } from "node:child_process";
import {
  chmodSync,
  copyFileSync,
  mkdirSync,
  realpathSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { delimiter, dirname, join } from "node:path";
import { type ShownWords, shownWords } from "dalbo-brands";
import { repoPathSchema } from "dalbo-limits";
import { tempFolder } from "dalbo-vitest-preset";
import type { Checker } from "#src/checkers/checkers.ts";

/** A small repo with something for every checker to find, and a stand-in git for it, since no test runs git (slice-023h). */

export const REPO = realpathSync(join(import.meta.dirname, "..", "..", "..", "..", ".."));

/** The commit the stand-in git says is checked out. */
export const HEAD = "a".repeat(40);
/** And in a folder that has a file named `another-repo`. */
const ELSEWHERE = "c".repeat(40);
/**
 * Has every file at each commit as it is now, but how the lint was measured, so lists-held has a change to find; and no merge under way. Lists the files there are, by their globs where it's given any; says one commit, whose message has a body; and nothing changed. By
 * `STAND_IN_GIT` it says a file is `changed`, or `can't list`.
 */
const GIT = `#!/usr/bin/env node
const { existsSync, readdirSync, readFileSync } = require("node:fs");
const { join, matchesGlob, relative } = require("node:path");
const args = process.argv.slice(2).filter((word) => word !== "--no-replace-objects");
const said = {
  "rev-parse HEAD": (existsSync("another-repo") ? "${ELSEWHERE}" : "${HEAD}") + "\\n",
  "rev-parse --is-shallow-repository": "false\\n",
  "rev-parse --verify --quiet ${"b".repeat(40)}^{commit}": "${"b".repeat(40)}\\n",
  "rev-parse --verify --quiet refs/heads/main": "${"b".repeat(40)}\\n",
};
const globs = args.filter((word) => word.startsWith(":(glob)")).map((word) => word.slice(7));
const under = (folder) => readdirSync(folder, { withFileTypes: true }).flatMap((entry) =>
  entry.isDirectory() ? under(join(folder, entry.name)) : entry.isFile() ? [relative(".", join(folder, entry.name))] : []);
const files = () => under(".").filter((path) => globs.length === 0 || globs.some((glob) => matchesGlob(path, glob)));
const textThen = (asked) => {
  const path = asked.slice(asked.indexOf(":") + 1);
  if (!existsSync(path)) return asked + " missing\\n";
  const text = readFileSync(path, "utf8").replace('"leftOut":[]', '"leftOut":["a"]');
  return "${HEAD} blob " + Buffer.byteLength(text) + "\\n" + text + "\\n";
};
const how = process.env.STAND_IN_GIT;
if (args[0] === "ls-files" && how === "can't list") process.exit(128);
else if (args[0] === "ls-files") process.stdout.write(files().map((path) => path + "\\0").join(""));
else if (args[0] === "merge-base") process.stdout.write("${"b".repeat(40)}\\n");
else if (args.at(-1).startsWith("MERGE_HEAD")) process.exit(1);
else if (args[0] === "cat-file") process.stdout.write(readFileSync(0, "utf8").split("\\0").filter(Boolean).map((asked) => textThen(asked)).join(""));
else if (args.includes("status")) process.stdout.write(how === "changed" ? " M packages/one/src/one.ts\\0" : "");
else if (args.includes("log")) process.stdout.write("${HEAD}\\na subject\\n\\nand a body\\0");
else if (said[args.join(" ")] !== undefined) process.stdout.write(said[args.join(" ")]);
else { process.stderr.write("the stand-in git wasn't told of: " + args.join(" ")); process.exit(128); }
`;

/** One of what each finds: a plain \`string\`, a \`let\`, a brand's name and a closed set in two files, the home folder asked for. */
const ONE = `import { homedir } from "node:os";
export type Plain = string;
export let moves = homedir();
export const Side = defaultBranded("Side", z.enum(["first", "second"]));
`;
const NO_ROWS = { approvedBy: [], rows: [] };
const FEATURE = "Feature: One\n\n  @nothing:known\n  Scenario: One\n    Given one\n";
/** What's installed is ignored, as in any repo: it's a link to this one's here, and `oxlint --print-config` would walk round every link between our packages (slice-066a). */
const FILES = {
  ".gitignore": "node_modules\n",
  "package.json": { name: "small", private: true, type: "module" },
  "pnpm-workspace.yaml": "packages:\n  - packages/*\n",
  "README.md": "[gone](gone.md)\n",
  "tsconfig.base.json": { compilerOptions: { strict: true } },
  "tsconfig.json": { compilerOptions: { strict: true }, include: ["packages"] },
  "config-conventions.json": {
    tsconfigs: ["tsconfig.base.json"],
    include: null,
    sharedTasks: [],
    tests: [],
    testFilesEnd: null,
  },
  "oxlint.dailies.config.ts": `export { default } from ${JSON.stringify(join(REPO, "oxlint.dailies.config.ts"))};\n`,
  "oxlint.config.ts": `export default { categories: { correctness: "error", suspicious: "error" } };\n`,
  "folder-sizes.approved.json": NO_ROWS,
  "limits.approved.json": NO_ROWS,
  "naked-types.approved.json": { ...NO_ROWS, forGood: [] },
  "starts-git.approved.json": { ...NO_ROWS, forGood: [] },
  "subject-uses.approved.json": NO_ROWS,
  "switched-off-checks.approved.json": NO_ROWS,
  "code-smells.approved.json": NO_ROWS,
  "lint-counts.approved.json": {
    ...NO_ROWS,
    measured: { designRules: {}, countedBySmell: {}, leftOut: [] },
  },
  "secrets-scan-allowed.approved.json": [],
  "packages/one/package.json": {
    name: "one",
    type: "module",
    coverageMinimum: 100,
    coverageExclusions: ["src/one.ts"],
    limits: { fileLines: { most: 400, why: "a test's" } },
    dependencies: { "nobody-imports": "1.0.0" },
  },
  "packages/one/tsconfig.json": {
    extends: "../../tsconfig.base.json",
    compilerOptions: { strict: false },
  },
  "packages/one/vitest.config.ts": `export default { test: { include: ["tests/**/*.test.ts"] } };\n`,
  "packages/one/src/one.ts": ONE,
  "packages/one/src/two.ts": `export const Side = defaultBranded("Side", z.enum(["first", "second"]));\n`,
  "packages/one/src/off.ts": "/* eslint-disable no-var */\nexport const off = 1;\n",
  "packages/one/src/four.ts": "export const four = (a: 1, b: 2, c: 3, d: 4) => [a, b, c, d];\n",
  "packages/one/src/relay.ts": `export const at = "${["ws", "://localhost:4000/"].join("")}";\n`,
  "packages/one/src/started.ts": `export const started = "git";\n`,
  "packages/one/tests/unit/one.test.ts": `import { it } from "vitest";\nit("one", () => {});\n`,
  "packages/dalbo/package.json": {
    name: "dalbo",
    type: "module",
    imports: { "#src/*.ts": "./src/*.ts" },
    coverageMinimum: 100,
  },
  "packages/dalbo/src/commands/check/one.ts": `import "dalbo-store-json";\nimport "#src/sliks/one.ts";\n`,
  "packages/dalbo/src/sliks/one.ts": "export const one = 1;\n",
  "docs/dalbo/features/one.feature": FEATURE,
  "packages/one/tests/features/two.feature": FEATURE,
};

export interface SmallRepo {
  readonly root: ReturnType<typeof join>;
  readonly git: ReturnType<typeof join>;
  /** Where a checker is started, where that isn't the repo it's given. */
  readonly from?: ReturnType<typeof join>;
}

export const write = (path: ReturnType<typeof join>, text: ShownWords): void => {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
};

/** The stand-in git, put in a folder to be first on the PATH. */
export const gitIn = (folder: ReturnType<typeof join>): void => {
  write(join(folder, "git"), shownWords(GIT));
  chmodSync(join(folder, "git"), 0o755);
  write(join(folder, "package.json"), shownWords('{ "type": "commonjs" }'));
};

export const smallRepo = (): SmallRepo => {
  const top = realpathSync(tempFolder("dalbo-checkers-"));
  const [root, git] = [join(top, "repo"), join(top, "git")];
  for (const [path, text] of Object.entries(FILES))
    write(join(root, path), shownWords(typeof text === "string" ? text : JSON.stringify(text)));
  // A folder past twelve entries.
  for (const at of Array.from({ length: 13 }, (_none, one) => String(one)))
    write(
      join(root, "packages", "one", "src", "many", `${at}.ts`),
      shownWords(`export const n${at} = 1;\n`),
    );
  copyFileSync(join(REPO, "knip.jsonc"), join(root, "knip.jsonc"));
  symlinkSync(join(REPO, "node_modules"), join(root, "node_modules"));
  gitIn(git);
  return { root, git };
};

interface Ran {
  readonly exit: ShownWords;
  readonly stdout: ShownWords;
  readonly stderr: ShownWords;
}
/** The program, run as a checker is. */
const LISTS_TODAY: Pick<Checker, "program" | "args" | "root"> = {
  program: repoPathSchema.parse("packages/lint/bin/listsToday.ts"),
  args: [],
  root: "word",
};
/** A checker of this repo's run over a small one, by its real program. */
export const ranOver = (
  { root, git, from = root }: SmallRepo,
  checker: Pick<Checker, "program" | "args" | "root">,
  ...more: readonly ReturnType<typeof join>[]
): Promise<Ran> => {
  const { program, args } = checker;
  const where = {
    word: [root],
    cwd: [],
    "word-after-its-folder": [join(dirname(root), "records"), root],
  }[checker.root];
  const PATH = [git, join(REPO, "node_modules", ".bin"), process.env.PATH ?? ""].join(delimiter);
  return new Promise((done) => {
    execFile(
      process.execPath,
      [join(REPO, program), ...args, ...where, ...more],
      { cwd: from, env: { ...process.env, PATH }, maxBuffer: 64 * 1024 * 1024 },
      (error, stdout, stderr) => {
        done({
          exit: shownWords(String(error === null ? 0 : error.code)),
          stdout: shownWords(stdout),
          stderr: shownWords(stderr),
        });
      },
    );
  });
};

/** An approval as `lists:today` is given it. */
const RAISED = ["--approver", "nobody", "--at", "2026-12-24T12:00:00.000Z"];
const SAID = ["--asked", "whether a test may", "--words", "yes"];
/** `pnpm lists:today` over one, by its real program: every list there, or one raised too. */
export const listsToday = (repo: SmallRepo, ...raise: readonly "lint-counts"[]): Promise<Ran> => {
  // It brings a list only where its check is: here that's a file by its name.
  write(join(repo.root, "packages/lint/bin/lintRatchet.ts"), shownWords("export {};\n"));
  return ranOver(
    repo,
    LISTS_TODAY,
    ...raise.flatMap((list) => ["--raise", list, ...RAISED, ...SAID]),
  );
};

/** What `format` says of a file in one, as its exit: 0 where nothing would change. */
export const formatted = (
  { root }: SmallRepo,
  path: ReturnType<typeof join>,
): Promise<ShownWords> =>
  new Promise((done) => {
    const oxfmt = join(REPO, "node_modules", ".bin", "oxfmt");
    execFile(oxfmt, ["--check", path], { cwd: root }, (error) => {
      done(shownWords(String(error === null ? 0 : error.code)));
    });
  });
