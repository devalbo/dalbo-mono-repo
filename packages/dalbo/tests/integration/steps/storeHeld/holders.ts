import { spawn } from "node:child_process";
import { join } from "node:path";
import { After } from "quickpickle";
import type { Scenario } from "../../../helpers/featureWorld.ts";

/** The other processes a scenario has running, each let go when it says, or as it ends. */

export interface Other {
  readonly pid: number;
  readonly letGo: () => Promise<void>;
}

const others = new WeakMap<Scenario, Other[]>();

/** `other` the scenario's, let go at its end if it isn't before. */
export const heldBy = (world: Scenario, other: Other): void => {
  others.set(world, [...(others.get(world) ?? []), other]);
};

/** Every process the scenario has holding something, let go, and ended. */
export const letGo = async (world: Scenario): Promise<void> => {
  const held = others.get(world) ?? [];
  others.delete(world);
  await Promise.all(held.map((other) => other.letGo()));
};

After(letGo);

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
  if (!(await Promise.race([ready, ended.then(() => false)])) || child.pid === undefined) {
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

/** A process that does nothing till it's let go: a making folder's maker. */
export const idling = (): Promise<Other> =>
  started(["-e", 'process.stdout.write("ready\\n"); process.stdin.resume();']);

/** The id of a process that has ended. */
export const goneProcess = async (): Promise<number> => {
  const other = await idling();
  await other.letGo();
  return other.pid;
};
