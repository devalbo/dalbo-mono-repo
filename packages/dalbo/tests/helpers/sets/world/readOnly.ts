import { existsSync } from "node:fs";
import { chmod, mkdir, readdir, stat } from "node:fs/promises";
import { join } from "node:path";
import { counted, type Inferred } from "dalbo-brands";
import { type FilePath, filePathSchema } from "dalbo-facts";
import { z } from "zod";

/** A file's mode, as `stat` gives it. */
const modeSchema = counted("a file's mode", z.int().nonnegative());
type Mode = Inferred<typeof modeSchema>;

/** What a scenario has made read-only, and makes writable again as it ends. */
export class ReadOnly {
  private locked: { readonly path: FilePath; readonly mode: Mode }[] = [];

  /** Makes a folder and all in it read-only, until the scenario ends. */
  async lock(folder: FilePath): Promise<void> {
    await mkdir(folder, { recursive: true });
    const files = await readdir(folder, { recursive: true });
    for (const file of [...files.map((each) => join(folder, each)), folder]) {
      await this.lockAlone(filePathSchema.parse(file));
    }
  }

  /** Makes one file or folder read-only, and nothing in it, until the scenario ends. */
  async lockAlone(path: FilePath): Promise<void> {
    const { mode } = await stat(path);
    await chmod(path, mode & 0o555);
    this.locked.unshift({ path, mode });
  }

  /** Makes what was locked writable again, each as it was. */
  async unlock(): Promise<void> {
    const locked = this.locked;
    this.locked = [];
    // One may be gone: SQLite takes its own `-shm` away.
    for (const { path, mode } of locked) if (existsSync(path)) await chmod(path, mode);
  }
}
