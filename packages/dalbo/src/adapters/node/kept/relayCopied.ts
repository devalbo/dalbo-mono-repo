import { existsSync } from "node:fs";
import { chmod, cp, mkdir, readdir, stat } from "node:fs/promises";
import { join } from "node:path";
import { filePathSchema, type LockWait, STORE_FILES } from "dalbo-facts";
import { backedUpInOneStep } from "dalbo-store-sqlite";
import type { CopiesInto } from "#src/facts/layout/keeping.ts";

/** The relay's folder copied beside a store's backup, its database as of one moment, a relay running or not (slice-062b, Design 8): it isn't encrypted, so SQLite can copy it. */

const DATABASE = `${STORE_FILES.relay}.db`;
const BESIDE = new Set(["", "-journal", "-wal", "-shm"].map((end) => `${DATABASE}${end}`));

export const relayCopiedWithin =
  (lockWait: LockWait): CopiesInto =>
  async (folder, to) => {
    const [at, into] = [join(folder, STORE_FILES.relay), join(to, STORE_FILES.relay)];
    if (!existsSync(at)) return;
    const { mode } = await stat(at);
    await mkdir(into, { recursive: true });
    await chmod(into, mode);
    const names = await readdir(at);
    const rest = names.filter((name) => !BESIDE.has(name));
    await Promise.all(
      rest.map((name) =>
        cp(join(at, name), join(into, name), { recursive: true, preserveTimestamps: true }),
      ),
    );
    if (!names.includes(DATABASE)) return;
    const from = filePathSchema.parse(join(at, DATABASE));
    const copy = filePathSchema.parse(join(into, DATABASE));
    const its = await stat(from);
    await backedUpInOneStep(from, copy, lockWait.ms());
    await chmod(copy, its.mode);
  };
