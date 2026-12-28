import { cpSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { type FilePath, filePathSchema } from "dalbo-facts";
import { type Build, buildSchema } from "#src/workspace/shipped/build.contract.ts";
import type { LibrariesWrong } from "#src/workspace/shipped/builtHere.contract.ts";
import { type BuiltFile, contentOf } from "#src/workspace/shipped/made.ts";
import { BUILD_FILE } from "#src/workspace/shipped/running.ts";
import { bundled } from "./bundled.ts";
import { wrongOf } from "./named.ts";
import { type Begun, inside, LOCKFILE, PACKAGE, PARTS, ROOT } from "./places.ts";

/** A build made whole in a folder: its code, what it reads as it runs, and what it says of itself (slice-045b). */

/** A folder copied but for its hidden files, as Finder's `.DS_Store`: dalbo reads none, and git may not have them. */
const copied = (source: FilePath, to: FilePath): void => {
  cpSync(source, to, { recursive: true, filter: (file) => !basename(file).startsWith(".") });
};

/** Every file there is, a hidden one too: what's hashed is what's run. */
const filesIn = (out: FilePath): readonly BuiltFile[] => {
  const files = readdirSync(out, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name));
  return files.map((file) => ({
    path: filePathSchema.parse(file.slice(out.length + 1)),
    bytes: new Uint8Array(readFileSync(file)),
  }));
};

/** The build; or which of its libraries are wrong, `build.json` not written. */
type Made =
  | { readonly is: "made"; readonly build: Build }
  | { readonly is: "wrong"; readonly why: NonNullable<ReturnType<LibrariesWrong>> };

/** Made in `out`, by its commit and when it was begun. */
export const madeWhole = async (out: FilePath, { commit, from, builtAt }: Begun): Promise<Made> => {
  const app = inside(out, "app", "bin");
  const asked = await bundled(app);
  const why = wrongOf(asked);
  if (why !== null) return { is: "wrong", why };
  for (const part of PARTS) copied(inside(PACKAGE, part), inside(out, part));
  copied(inside(ROOT, "packages", "store-sqlite", "src", "migrations"), inside(app, "migrations"));
  const files = filesIn(out);
  const lockfile = new Uint8Array(readFileSync(join(ROOT, LOCKFILE)));
  const content = await contentOf(files, lockfile);
  const made = buildSchema.parse({ builtAt, commit, from, content, files: files.length });
  // Last, so a build that stopped half way says it can't tell which it is.
  writeFileSync(join(out, BUILD_FILE), `${JSON.stringify(made, null, 2)}\n`);
  return { is: "made", build: made };
};
