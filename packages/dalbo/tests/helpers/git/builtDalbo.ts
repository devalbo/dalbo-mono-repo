import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { ShownWords } from "dalbo-brands";
import { commitSchema, type FilePath, filePathSchema, fileTextSchema } from "dalbo-facts";
import { tempFolder } from "dalbo-vitest-preset";
import { type Build, buildSchema } from "#src/workspace/shipped/build.contract.ts";
import { namedIn } from "#src/workspace/shipped/libraries.ts";
import { dalboAt } from "#tests/helpers/realDalbo.ts";

/** dalbo built for real by `bin/build.ts` (slice-045b). What it asks of git a stand-in answers, so no test reaches real git. */

export const PACKAGE = filePathSchema.parse(join(import.meta.dirname, "..", "..", ".."));
export const COMMIT = commitSchema.parse("a".repeat(40));
const BUILD_BIN = filePathSchema.parse(join(PACKAGE, "bin", "build.ts"));

/** All the build asks: whether its files are tracked and committed, the commit, and `main`'s line. Asked anything else, it fails. */
const standIn = (lockfile: "committed" | "changed") => `#!/bin/sh
case "$*" in
  "ls-files --error-unmatch "*) echo there ;;
  "rev-parse HEAD" | "rev-list --first-parent main") echo ${COMMIT} ;;
  "status --porcelain -- :(top)pnpm-lock.yaml") ${lockfile === "changed" ? 'echo " M pnpm-lock.yaml"' : ":"} ;;
  "status --porcelain -- "*) ;;
  *) exit 1 ;;
esac
`;

/** dalbo built into `folder`, by the command itself. */
export const buildInto = async (
  folder: FilePath,
  lockfile: Parameters<typeof standIn>[0] = "committed",
): ReturnType<typeof dalboAt> => {
  const bin = filePathSchema.parse(tempFolder("dalbo-git-"));
  await writeFile(join(bin, "git"), standIn(lockfile), { mode: 0o755 });
  return dalboAt(BUILD_BIN, bin, [folder], { PATH: `${bin}:${process.env["PATH"] ?? ""}` });
};

/** What the build in `dist` says of itself. */
export const buildIn = async (dist: FilePath): Promise<Build> =>
  buildSchema.parse(JSON.parse(await readFile(join(dist, "build.json"), "utf8")));

/** The libraries that aren't ours, as dalbo's own `package.json` names them: what an install puts beside dalbo (slice-045d). */
export const outsideLibraries = async (): Promise<readonly ShownWords[]> => {
  const text = await readFile(join(PACKAGE, "package.json"), "utf8");
  const named = [...namedIn([fileTextSchema.parse(text)]).values()];
  return named.flatMap((each) => [...each.keys()]).filter((name) => !name.startsWith("dalbo-"));
};
