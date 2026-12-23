import { type FilePath, filePathSchema } from "../../facts/basics/paths.ts";
import type { ReadFile } from "./ports.ts";

/**
 * A file read as git commits it (slice-024, A4): a link is its target's path, a short text, never
 * what it points to, so a link to a folder can be read and one to a file outside the repo isn't
 * followed there. The bin gives Node's `lstat`, `readFile` and `readlink`; a test its own.
 */

export interface FilePorts {
  /** What's at `path`, a file or folder, or a link, not following it: gone is not found, and nothing else. */
  readonly look: (path: FilePath) => Promise<"file" | "link" | "gone" | "failed">;
  /** A file's text. */
  readonly text: ReadFile;
  /** A link's target's path, as its text. */
  readonly target: ReadFile;
}

/** The folders on `path`, outermost first: `a/b/c.md` has `a` and `a/b`. */
const foldersOn = (path: FilePath): readonly FilePath[] =>
  path
    .split("/")
    .slice(0, -1)
    .map((_, at, parts) => filePathSchema.parse(parts.slice(0, at + 1).join("/")));

/**
 * What's at `path`, a link among its folders counted: git sees a file under a folder that's become a
 * link as deleted, so it's gone, never read through the link (cl-rp1's landing review, 1).
 */
const lookAlong = async (
  files: FilePorts,
  path: FilePath,
): Promise<Awaited<ReturnType<FilePorts["look"]>>> => {
  for (const folder of foldersOn(path)) {
    const look = await files.look(folder);
    if (look !== "file") return look === "link" ? "gone" : look;
  }
  return files.look(path);
};

export const readAsCommitted =
  (files: FilePorts): ReadFile =>
  async (path) => {
    const look = await lookAlong(files, path);
    if (look === "gone" || look === "failed") return { is: look };
    return look === "link" ? files.target(path) : files.text(path);
  };
