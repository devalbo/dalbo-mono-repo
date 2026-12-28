import { MemoryProvider } from "node:vfs";
import { defaultBranded, type Inferred, type ShownWords, shownWords } from "dalbo-brands";
import { z } from "zod";

/** Which writing call, the first being 1. */
export const callNumberSchema = defaultBranded("WritingCallNumber", z.int().min(1)).schema();
type CallNumber = Inferred<typeof callNumberSchema>;

type TreePath = Parameters<MemoryProvider["unlinkSync"]>[0];
type Making = Parameters<MemoryProvider["mkdirSync"]>[1];
type Opening = Parameters<MemoryProvider["openSync"]>;
type Opened = ReturnType<MemoryProvider["openSync"]>;

/**
 * A memory tree that fails at its N-th writing call (slice-022a, Design 2): `mkdir`, `open` to write,
 * `rename`, `rmdir` and `unlink`, each counted once at the provider, reads never. Given no N, it
 * counts and never fails, so a test learns how many calls a run makes.
 */
export class StoppingProvider extends MemoryProvider {
  /** The writing calls made so far, each named: `rename dalbo-db.sqlite`. */
  readonly writes: ShownWords[] = [];
  #stopAt: CallNumber | null = null;

  /** Fail at the `n`-th writing call from now (1 for the next), or never with null. */
  stopAt(n: CallNumber | null): void {
    this.writes.length = 0;
    this.#stopAt = n;
  }

  #quiet = false;

  /** Runs `body` with nothing counted or stopped: what stands for SQLite's own writing (Design 2). */
  uncounted<T>(body: () => T): T {
    this.#quiet = true;
    try {
      return body();
    } finally {
      this.#quiet = false;
    }
  }

  #counted(call: "mkdir" | "open" | "rename" | "rmdir" | "unlink", path: TreePath): void {
    if (this.#quiet) return;
    this.writes.push(shownWords(`${call} ${path.split("/").slice(-2).join("/")}`));
    if (this.writes.length === this.#stopAt) {
      this.#stopAt = null;
      throw Object.assign(new Error(`stopped at writing call ${String(this.writes.length)}`), {
        code: "EIO",
      });
    }
  }

  override mkdirSync(path: TreePath, options?: Making): TreePath | undefined {
    this.#counted("mkdir", path);
    return super.mkdirSync(path, options);
  }

  override openSync(...[path, flags, mode]: Opening): Opened {
    if (flags !== undefined && /[wax+]/u.test(String(flags))) this.#counted("open", path);
    return super.openSync(path, flags, mode);
  }

  override renameSync(from: TreePath, to: TreePath): void {
    this.#counted("rename", from);
    super.renameSync(from, to);
  }

  override rmdirSync(path: TreePath): void {
    this.#counted("rmdir", path);
    super.rmdirSync(path);
  }

  override unlinkSync(path: TreePath): void {
    this.#counted("unlink", path);
    super.unlinkSync(path);
  }
}
