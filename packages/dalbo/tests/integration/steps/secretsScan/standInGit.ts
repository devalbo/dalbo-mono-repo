import { chmod, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { defaultBranded, type Inferred } from "dalbo-brands";
import type { FilePath } from "dalbo-facts";
import { z } from "zod";
import { freshFolder } from "#tests/helpers/realDalbo.ts";

/**
 * A stand-in for git, for the secrets scan's scenarios (slice-024, A2 1: "git's list served by a
 * stand-in `git` on the `PATH` the step puts there, never real git"). It answers `ls-files` from the
 * names it's given, by its flags as git does: without `-z` a name outside ASCII is quoted, without
 * `--others` the new files are left out, without `--exclude-standard` the ignored ones are listed
 * too. Anything else, or a list it's told it can't give, fails as git does outside a repo.
 */

/** A file's name as git has it, its bytes in hex, so one that isn't UTF-8 can be said. */
const gitNameSchema = defaultBranded("GitNameInHex", z.hex()).schema();
export type GitName = Inferred<typeof gitNameSchema>;

/** The names git would list. */
export interface GitList {
  readonly tracked: readonly GitName[];
  readonly added: readonly GitName[];
  readonly ignored: readonly GitName[];
  readonly lists: boolean;
}

const STAND_IN = String.raw`
import { readFileSync } from "node:fs";
const list = JSON.parse(readFileSync(new URL("list.json", import.meta.url), "utf8"));
const args = process.argv.slice(2);
if (args[0] !== "ls-files" || !list.lists) {
  process.stderr.write("fatal: not a git repository\n");
  process.exit(128);
}
const has = (...flags) => flags.some((flag) => args.includes(flag));
const others = has("--others", "-o");
const names = [
  ...(has("--cached", "-c") || !others ? list.tracked : []),
  ...(others ? list.added : []),
  ...(others && !has("--exclude-standard") ? list.ignored : []),
].map((hex) => Buffer.from(hex, "hex"));
const quoted = (name) => {
  const plain = [...name].every((byte) => byte >= 32 && byte <= 126 && byte !== 34 && byte !== 92);
  if (plain) return name;
  const shown = [...name].map((byte) =>
    byte < 32 || byte > 126 ? "\\" + byte.toString(8).padStart(3, "0") : byte === 34 || byte === 92 ? "\\" + String.fromCharCode(byte) : String.fromCharCode(byte),
  );
  return Buffer.from('"' + shown.join("") + '"');
};
process.stdout.write(Buffer.concat(names.flatMap((name) => has("-z") ? [name, Buffer.from([0])] : [quoted(name), Buffer.from("\n")])));
`;

/** A folder holding the stand-in, as `git`, knowing `list`: the folder to put first on the PATH. */
export const standInGit = async (list: GitList): Promise<FilePath> => {
  const folder = await freshFolder();
  await writeFile(join(folder, "list.json"), JSON.stringify(list));
  await writeFile(join(folder, "git.mjs"), STAND_IN);
  const git = join(folder, "git");
  await writeFile(git, `#!/bin/sh\nexec "${process.execPath}" "${join(folder, "git.mjs")}" "$@"\n`);
  await chmod(git, 0o755);
  return folder;
};

/** A name as the stand-in takes it. */
export const hexOf = (name: FilePath | Uint8Array): GitName =>
  gitNameSchema.parse(Buffer.from(name).toString("hex"));
