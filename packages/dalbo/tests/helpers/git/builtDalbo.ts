import { realpathSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { type ShownWords, shownWords } from "dalbo-brands";
import { commitSchema, type FilePath, filePathSchema, fileTextSchema } from "dalbo-facts";
import { tempFolder } from "dalbo-vitest-preset";
import { type Build, buildSchema } from "#src/workspace/shipped/build.contract.ts";
import { namedIn } from "#src/workspace/shipped/libraries.ts";
import { dalboAt } from "#tests/helpers/realDalbo.ts";

/** dalbo built for real by `bin/build.ts` (slice-045b). What it asks of git a stand-in answers, so no test reaches real git. */

export const PACKAGE = filePathSchema.parse(join(import.meta.dirname, "..", "..", ".."));
export const COMMIT = commitSchema.parse("a".repeat(40));
const BUILD_BIN = filePathSchema.parse(join(PACKAGE, "bin", "build.ts"));

type Lockfile = "committed" | "changed";
interface OnPath {
  readonly bin: FilePath;
  readonly PATH: ShownWords;
}

/** Where this checkout is, as git gives it: with no link in it. */
const TOP = realpathSync(join(PACKAGE, "..", ".."));

/** All the build asks: whether its files are kept and committed, the commit, `main`'s line, and which folder is the main checkout. Asked anything else, it fails. */
const standIn = (lockfile: Lockfile) => String.raw`#!/bin/sh
for last; do :; done
case "$*" in
  "rev-parse --show-toplevel") echo "${TOP}" ;;
  "ls-files -z --cached --full-name -- "*) printf '%s\0' "${"$"}{last#":(top,literal)"}" ;;
  "rev-parse HEAD" | "--no-replace-objects rev-list --first-parent refs/heads/main") echo ${COMMIT} ;;
  "worktree list --porcelain -z") printf 'worktree %s\0HEAD %s\0detached\0\0' "${TOP}" ${COMMIT} ;;
  "--no-optional-locks status "*" -- :(top,literal)pnpm-lock.yaml") ${lockfile === "changed" ? String.raw`printf ' M pnpm-lock.yaml\0'` : ":"} ;;
  "--no-optional-locks status "*) ;;
  *) exit 1 ;;
esac
`;

/** A folder with that `git` in it, first on the `PATH` it gives, and `pnpm` too where one is given. */
const pathWith = async (lockfile: Lockfile, pnpm: ShownWords | null): Promise<OnPath> => {
  const bin = filePathSchema.parse(tempFolder("dalbo-git-"));
  await writeFile(join(bin, "git"), standIn(lockfile), { mode: 0o755 });
  if (pnpm !== null) await writeFile(join(bin, "pnpm"), pnpm, { mode: 0o755 });
  const { PATH = "" } = process.env;
  return { bin, PATH: shownWords(`${bin}:${PATH}`) };
};

/** `pnpm dalbo:build` as it's typed, with no folder named: `dist` is in place of the checkout's own. A `pnpm` given stands in for the real one. */
export const buildHere = async (
  dist: FilePath,
  words: readonly "--back"[],
  pnpm: ShownWords | null,
): ReturnType<typeof dalboAt> => {
  const { bin, PATH } = await pathWith("committed", pnpm);
  return dalboAt(BUILD_BIN, bin, words, { PATH, TEST_DALBO_DIST_DIR: dist });
};

/** dalbo built into `folder`, by the command itself. */
export const buildInto = async (
  folder: FilePath,
  lockfile: Lockfile = "committed",
): ReturnType<typeof dalboAt> => {
  const { bin, PATH } = await pathWith(lockfile, null);
  return dalboAt(BUILD_BIN, bin, [folder], { PATH });
};

/** What the build in `dist` says of itself. */
export const buildIn = async (dist: FilePath): Promise<Build> => {
  const contents = await readFile(join(dist, "build.json"), "utf8");
  return buildSchema.parse(JSON.parse(contents));
};

/** The libraries that aren't ours, as dalbo's own `package.json` names them: what an install puts beside dalbo (slice-045d). */
export const outsideLibraries = async (): Promise<readonly ShownWords[]> => {
  const text = await readFile(join(PACKAGE, "package.json"), "utf8");
  const named = [...namedIn([fileTextSchema.parse(text)]).values()];
  return named.flatMap((each) => [...each.keys()]).filter((name) => !name.startsWith("dalbo-"));
};
