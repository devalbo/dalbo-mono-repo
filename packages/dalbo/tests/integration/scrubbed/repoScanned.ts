import { createHash } from "node:crypto";
import { chmod, mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { type FilePath, filePathSchema } from "../../../src/adapters/ports.ts";
import { joined } from "../../helpers/parts.ts";
import { freshFolder } from "../../helpers/realDalbo.ts";
import { type Checked, scrubCheck } from "./checkFixtures.ts";

/**
 * A folder for `scrubCheck --repo` to scan, and the `git` it asks (slice-024's verification.md): a
 * stand-in, first on the run's `PATH`, so no test runs real git. It lists the names it's given, going
 * by its flags as git does: without `-z` a name outside ASCII is quoted, without `--others` the new
 * files are left out, without `--exclude-standard` the ignored ones are listed too.
 */

/** What the folder holds, each file by its name from the folder, with its text or bytes. */
export interface Holding {
  readonly tracked?: Readonly<Record<string, string | Uint8Array>>;
  /** Not added yet, and not ignored. */
  readonly added?: Readonly<Record<string, string | Uint8Array>>;
  readonly ignored?: Readonly<Record<string, string | Uint8Array>>;
  /** Tracked, and not on disk. */
  readonly gone?: readonly string[];
  /** Tracked, and a folder where a file should be, so reading it fails though it's there. */
  readonly unreadable?: readonly string[];
}

export interface Scanned {
  readonly folder: FilePath;
  readonly gitIn: FilePath;
}

/** How the stand-in answers: from its list, or failing as git does outside a repo. */
export type GitAnswers = "git lists them" | "git can't";

const STAND_IN = `
import { readFileSync } from "node:fs";
const { tracked, added, ignored, answers } = JSON.parse(readFileSync(new URL("list.json", import.meta.url), "utf8"));
const args = process.argv.slice(2);
if (args[0] !== "ls-files" || answers !== "git lists them") {
  process.stderr.write("fatal: not a git repository\\n");
  process.exit(128);
}
const has = (...flags) => flags.some((flag) => args.includes(flag));
const others = has("--others", "-o");
const names = [
  ...(has("--cached", "-c") || !others ? tracked : []),
  ...(others ? added : []),
  ...(others && !has("--exclude-standard") ? ignored : []),
];
const octal = (byte) => "\\\\" + byte.toString(8).padStart(3, "0");
const quoted = (name) => {
  const shown = [...Buffer.from(name)].map((byte) =>
    byte < 32 || byte > 126 ? octal(byte) : byte === 34 || byte === 92 ? "\\\\" + String.fromCharCode(byte) : String.fromCharCode(byte),
  ).join("");
  return shown === name ? name : '"' + shown + '"';
};
process.stdout.write(names.map((name) => (has("-z") ? name + "\\0" : quoted(name) + "\\n")).join(""));
`;

/** The folder made, its files written, and the stand-in beside it knowing their names. */
export const holding = async (
  { tracked = {}, added = {}, ignored = {}, gone = [], unreadable = [] }: Holding,
  answers: GitAnswers = "git lists them",
): Promise<Scanned> => {
  const folder = await freshFolder();
  const gitIn = await freshFolder();
  for (const [name, text] of Object.entries({ ...tracked, ...added, ...ignored })) {
    await mkdir(join(folder, dirname(name)), { recursive: true });
    await writeFile(join(folder, name), text);
  }
  for (const name of unreadable) await mkdir(join(folder, name), { recursive: true });
  const list = {
    tracked: [...Object.keys(tracked), ...gone, ...unreadable],
    added: Object.keys(added),
    ignored: Object.keys(ignored),
    answers,
  };
  await writeFile(join(gitIn, "list.json"), JSON.stringify(list));
  await writeFile(join(gitIn, "git.mjs"), STAND_IN);
  const git = join(gitIn, "git");
  await writeFile(git, `#!/bin/sh\nexec "${process.execPath}" "${join(gitIn, "git.mjs")}" "$@"\n`);
  await chmod(git, 0o755);
  return { folder, gitIn };
};

/** One row of the approved list (Design 3). */
export interface Row {
  readonly file: string;
  readonly sha256: string;
  readonly why: string;
  readonly approved: string;
}

/** The list's name at the root (Design 3). */
export const LIST = "secrets-scan-allowed.approved.json";

/** A row for `secret`, the text the scrubber takes out, in `file` (Design 3's hash). */
export const rowFor = (file: string, secret: string): Row => ({
  file,
  sha256: createHash("sha256").update(secret).digest("hex"),
  why: "a made-up value, for a test",
  approved: "devalbo, 2026-12-20: a test's words",
});

/** The task's run (Design 1), `--repo` with the list of `rows`, or a list's own text. */
export const scan = async (
  scanned: Scanned,
  rows: readonly Row[] | string = [],
): Promise<Checked> => {
  const text = typeof rows === "string" ? rows : JSON.stringify(rows);
  await writeFile(filePathSchema.parse(join(scanned.folder, LIST)), text);
  return scrubCheck(["--repo", "--allowed", LIST], scanned);
};

/** A named secret's line holding `value`, which is what the scrubber takes out of it. */
export const naming = (value: string): string => joined("api_", "key=", value);

/** A value like a real one, and its line. */
export const VALUE = "4p1K3yV4lue";
export const SECRET_LINE = naming(VALUE);
