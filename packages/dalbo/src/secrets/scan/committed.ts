import type { FilePath } from "../../adapters/ports.ts";
import type { ReadFile } from "./ports.ts";

/**
 * A file read as git commits it (slice-024, A4): a link is its target's path, a short text, never
 * what it points to, so a link to a folder can be read and one to a file outside the repo isn't
 * followed there. The bin gives Node's `lstat`, `readFile` and `readlink`; a test its own.
 */

export interface FilePorts {
  /** What's at `path`, not following a link: gone is not found, and nothing else. */
  readonly look: (path: FilePath) => Promise<"file" | "link" | "gone" | "failed">;
  /** A file's text. */
  readonly text: ReadFile;
  /** A link's target's path, as its text. */
  readonly target: ReadFile;
}

export const readAsCommitted =
  (files: FilePorts): ReadFile =>
  async (path) => {
    const look = await files.look(path);
    if (look === "gone" || look === "failed") return { is: look };
    return look === "link" ? files.target(path) : files.text(path);
  };
