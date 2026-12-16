import { MemoryProvider } from "node:vfs";

/**
 * A memory tree that fails at its N-th writing call (slice-022a, Design 2): `mkdir`, `open` to write,
 * `rename`, `rmdir` and `unlink`, each counted once at the provider, reads never. Given no N, it
 * counts and never fails, so a test learns how many calls a run makes.
 */
export class StoppingProvider extends MemoryProvider {
  /** The writing calls made so far, each named: `rename dalbo-db.sqlite`. */
  readonly writes: string[] = [];
  #stopAt: number | null = null;

  /** Fail at the `n`-th writing call from now (1 for the next), or never with null. */
  stopAt(n: number | null): void {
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

  #counted(call: string, path: string): void {
    if (this.#quiet) return;
    this.writes.push(`${call} ${path.split("/").slice(-2).join("/")}`);
    if (this.writes.length === this.#stopAt) {
      this.#stopAt = null;
      throw Object.assign(new Error(`stopped at writing call ${String(this.writes.length)}`), {
        code: "EIO",
      });
    }
  }

  override mkdirSync(path: string, options?: object): string | undefined {
    this.#counted("mkdir", path);
    return super.mkdirSync(path, options);
  }

  override openSync(path: string, flags?: string, mode?: number): object {
    if (flags !== undefined && /[wax+]/u.test(flags)) this.#counted("open", path);
    return super.openSync(path, flags, mode);
  }

  override renameSync(from: string, to: string): void {
    this.#counted("rename", from);
    super.renameSync(from, to);
  }

  override rmdirSync(path: string): void {
    this.#counted("rmdir", path);
    super.rmdirSync(path);
  }

  override unlinkSync(path: string): void {
    this.#counted("unlink", path);
    super.unlinkSync(path);
  }
}
