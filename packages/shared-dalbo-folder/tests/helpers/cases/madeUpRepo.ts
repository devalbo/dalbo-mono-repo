import {
  cpSync,
  globSync,
  mkdirSync,
  readdirSync,
  realpathSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { tempFolder } from "dalbo-vitest-preset";
import { type FolderPath, folderPathSchema } from "#src/node/places.ts";

/** A small repo whose one package is tested by the preset, for real suites that ask the shared folder (slice-031h2, cases marked P). */

const HERE = realpathSync(import.meta.dirname);
export const REPO = folderPathSchema.parse(HERE.slice(0, HERE.indexOf("/packages/")));
export const VITEST = join(REPO, "node_modules", "vitest", "vitest.mjs");
/** What a test of it leaves, so one that never ran is known. */
export const RAN = "ran.txt";
/** What Vitest settled on, as it says itself. */
export const SETTLED = "settled.txt";

const LEAVES = `import { appendFileSync } from "node:fs";
import { it } from "vitest";
it("leaves a word", () => {
  appendFileSync("${RAN}", "ran\\n");
});
`;
const STARTS_ANOTHER = `import { spawnSync } from "node:child_process";
import { expect, it } from "vitest";
it("starts a Vitest", { timeout: 60_000 }, () => {
  const args = ["run", "--config", "vitest.integration.config.ts", "--reporter=./settled.mjs"];
  const { status, stderr } = spawnSync(process.execPath, [${JSON.stringify(VITEST)}, ...args], { encoding: "utf8" });
  expect(stderr).toBe("");
  expect(status).toBe(0);
});
`;
const SAYS_SETTLED = `import { appendFileSync } from "node:fs";
export default class {
  onInit(vitest) {
    appendFileSync("${SETTLED}", String(vitest.config.maxWorkers) + "\\n");
  }
}
`;
const FILES = {
  "package.json": `{ "name": "small", "private": true, "type": "module" }`,
  "pnpm-workspace.yaml": "packages:\n  - packages/*\n",
  "check-workers.json": `{ "workspace": "small", "longFromSeconds": 30, "leastForLong": 4 }`,
  "packages/made/package.json": `{ "name": "made", "type": "module", "coverageMinimum": 0 }`,
  "packages/made/settled.mjs": SAYS_SETTLED,
  "packages/made/vitest.config.ts": `import { packageConfig } from "dalbo-vitest-preset";
export default packageConfig(import.meta.dirname);
`,
  "packages/made/vitest.integration.config.ts": `import { packageIntegrationConfig } from "dalbo-vitest-preset";
export default packageIntegrationConfig(import.meta.dirname);
`,
  "packages/made/tests/unit/one.test.ts": LEAVES,
  "packages/made/tests/unit/two.test.ts": LEAVES,
  "packages/made/tests/unit/starts.test.ts": STARTS_ANOTHER,
  "packages/made/tests/integration/inner.test.ts": LEAVES,
};

export interface MadeUpRepo {
  readonly root: FolderPath;
  /** Its one package's folder. */
  readonly made: FolderPath;
}

export const madeUpRepo = (): MadeUpRepo => {
  const root = folderPathSchema.parse(realpathSync(tempFolder("shared-repo-")));
  for (const [path, text] of Object.entries(FILES)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  const made = folderPathSchema.parse(join(root, "packages", "made"));
  cpSync(join(REPO, "knip.jsonc"), join(root, "knip.jsonc"));
  symlinkSync(join(REPO, "node_modules"), join(root, "node_modules"));
  mkdirSync(join(made, "node_modules"));
  symlinkSync(
    join(REPO, "packages", "vitest-preset"),
    join(made, "node_modules", "dalbo-vitest-preset"),
  );
  return { root, made };
};

/** git, which says one file is new, one isn't committed, and no more; asked anything else, it fails and says what. No test runs the real one. */
const STAND_IN_GIT = `#!/bin/sh
case "$*" in
  *"rev-parse --show-toplevel") pwd ;;
  *"branch --show-current") echo slice-043-made-up ;;
  *"rev-parse HEAD" | *"rev-parse --verify --quiet refs/heads/main" | *merge-base*) echo 0123456789abcdef0123456789abcdef01234567 ;;
  *"status --porcelain=v1 -z "*) printf '?? packages/made/src/new.ts\\0' ;;
  *ls-files*) printf 'packages/made/src/new.ts\\0' ;;
  *" diff "*) ;;
  *) echo "unknown to the stand-in: $*" >&2; exit 1 ;;
esac
`;
/** moon, which starts one real suite whatever it's asked to run, and knows of no task's inputs. */
const STAND_IN_MOON = `#!/bin/sh
case "$1" in
  query) echo '{"tasks":{}}' ;;
  *) cd packages/made && exec node ${VITEST} run one ;;
esac
`;
/** What `quick` reads of a repo besides: this one's own, so its scripts are held as they are. */
const READ_BY_QUICK = [
  "package.json",
  "dev-checks.json",
  "moon.yml",
  ".moon/workspace.yml",
  ".moon/tasks/*.yml",
  "packages/*/moon.yml",
  "packages/*/package.json",
  "packages/vitest-preset/{bin,src}/**/*.ts",
];

export interface RepoWithScripts extends MadeUpRepo {
  readonly standIns: FolderPath;
}
/** `root`'s modules this repo's, but its programs `standIns`: this repo's program for its checks takes its worktree's own before any other (slice-003a4). */
const standInsAsItsPrograms = (root: FolderPath, standIns: FolderPath): void => {
  const modules = join(root, "node_modules");
  unlinkSync(modules);
  mkdirSync(modules);
  for (const name of readdirSync(join(REPO, "node_modules")).filter((each) => each !== ".bin"))
    symlinkSync(join(REPO, "node_modules", name), join(modules, name));
  symlinkSync(standIns, join(modules, ".bin"));
};
/** The same with this repo's own scripts and the commands they start, and a folder with a git and a moon that stand in. */
export const withItsScripts = (): RepoWithScripts => {
  const repo = madeUpRepo();
  for (const path of globSync(READ_BY_QUICK, { cwd: REPO }))
    cpSync(join(REPO, path), join(repo.root, path));
  const preset = join("packages", "vitest-preset", "node_modules");
  symlinkSync(join(REPO, preset), join(repo.root, preset));
  const tags = join(repo.root, "packages", "dalbo", "tests", "tags");
  mkdirSync(tags, { recursive: true });
  writeFileSync(join(tags, "spans.ts"), `process.stdout.write("{}");\n`);
  writeFileSync(join(tags, "testsKept.ts"), `process.stdout.write("no test gone");\n`);
  const standIns = folderPathSchema.parse(join(repo.root, "stand-ins"));
  mkdirSync(standIns);
  writeFileSync(join(standIns, "git"), STAND_IN_GIT, { mode: 0o755 });
  writeFileSync(join(standIns, "moon"), STAND_IN_MOON, { mode: 0o755 });
  standInsAsItsPrograms(repo.root, standIns);
  return { ...repo, standIns };
};
