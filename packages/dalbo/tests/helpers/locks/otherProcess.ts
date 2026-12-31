import { spawn } from "node:child_process";
import { join } from "node:path";

/** Another process that holds something for a test, until it's let go. */
export interface Other {
  readonly pid: number;
  readonly letGo: () => Promise<void>;
}

/** Node run with `args`, ready once it says so; one that ends first is a failure, with its words. */
export const started = async (args: readonly string[]): Promise<Other> => {
  const child = spawn(process.execPath, args, { stdio: ["pipe", "pipe", "pipe"] });
  let said = "";
  child.stderr.on("data", (chunk: Buffer) => {
    said += chunk.toString();
  });
  const ended = new Promise<void>((resolve) => {
    child.once("close", () => {
      resolve();
    });
  });
  const ready = new Promise<boolean>((resolve) => {
    child.stdout.once("data", () => {
      resolve(true);
    });
  });
  const race = await Promise.race([ready, ended.then(() => false)]);
  if (!race || child.pid === undefined) {
    throw new Error(`the other process ended before it was ready: ${said}`);
  }
  return {
    pid: child.pid,
    letGo: async () => {
      child.stdin.end();
      await ended;
    },
  };
};

const HOLD_SQLITE = join(import.meta.dirname, "holdSqlite.ts");

/** A second process holding SQLite's file, or its write lock, or with the file open and no lock. */
export const sqliteHeld = (file: string, how: "file" | "open" | "writing"): Promise<Other> =>
  started([HOLD_SQLITE, file, how]);

/** A dalbo killed with SQLite open: its `-wal` and `-shm` are left. */
export const killedWithOpen = async (file: string): Promise<void> => {
  const child = spawn(process.execPath, [HOLD_SQLITE, file, "killed"], { stdio: "ignore" });
  await new Promise<void>((resolve) => {
    child.once("close", () => {
      resolve();
    });
  });
};
