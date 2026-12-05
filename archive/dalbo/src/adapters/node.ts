import { spawn } from "node:child_process";
import { access, appendFile, mkdir, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { hostname } from "node:os";
import { setTimeout as delay } from "node:timers/promises";
import { dirname } from "node:path";
import { factsOver } from "./facts.ts";
import { gitOver } from "./git.ts";
import type { Context, Environment, Files, ProcessOutput, Processes } from "./ports.ts";

/** Signal 0 checks that a process exists without touching it; EPERM means it exists as another user. */
export const isAlive = (
  pid: number,
  kill: (pid: number, signal: 0) => true = (id, signal) => process.kill(id, signal),
): boolean => {
  try {
    return kill(pid, 0);
  } catch (error) {
    const code: unknown = Reflect.get(new Object(error), "code");
    return code === "EPERM";
  }
};

export const nodeProcesses: Processes = {
  isAlive: (pid) => isAlive(pid),
  run: (command, args, cwd) =>
    new Promise<ProcessOutput>((resolve, reject) => {
      const child = spawn(command, args, { cwd, stdio: ["ignore", "pipe", "pipe"] });
      const stdout: Buffer[] = [];
      const stderr: Buffer[] = [];
      child.stdout.on("data", (chunk: Buffer) => {
        stdout.push(chunk);
      });
      child.stderr.on("data", (chunk: Buffer) => {
        stderr.push(chunk);
      });
      child.on("error", reject);
      child.on("close", (code) => {
        resolve({
          code: code ?? 1,
          stdout: Buffer.concat(stdout).toString("utf8"),
          stderr: Buffer.concat(stderr).toString("utf8"),
        });
      });
    }),
  stream: (command, args, cwd) =>
    new Promise<number>((resolve, reject) => {
      const child = spawn(command, args, { cwd, stdio: "inherit" });
      child.on("error", reject);
      child.on("close", (code) => {
        resolve(code ?? 1);
      });
    }),
};

export const nodeFiles: Files = {
  readText: (path) => readFile(path, "utf8"),
  writeText: async (path, text) => {
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, text);
  },
  appendText: async (path, text) => {
    await mkdir(dirname(path), { recursive: true });
    await appendFile(path, text);
  },
  remove: (path) => rm(path, { force: true }),
  link: async (target, path) => {
    await mkdir(dirname(path), { recursive: true });
    await symlink(target, path);
  },
  exists: (path) =>
    access(path).then(
      () => true,
      () => false,
    ),
};

/** The environment as dalbo reads it, from a process's env vars. */
export const environmentFrom = (
  vars: Readonly<Record<string, string | undefined>>,
): Environment => {
  const home = vars["HOME"];
  if (home === undefined || home === "") {
    throw new Error("dalbo: HOME is not set");
  }
  return {
    ci: vars["CI"] !== undefined && vars["CI"] !== "" && vars["CI"] !== "false",
    home,
    machine: hostname(),
    pid: process.pid,
    historyDir: vars["DALBO_HISTORY_DIR"],
    storeDir: vars["DALBO_STORE_DIR"],
    testStoreDir: vars["TEST_DALBO_STORE_DIR"],
  };
};

export const nodeContext = (vars: Readonly<Record<string, string | undefined>>): Context => ({
  processes: nodeProcesses,
  files: nodeFiles,
  git: gitOver(nodeProcesses),
  facts: factsOver(process),
  now: () => Date.now(),
  sleep: async (ms) => {
    await delay(ms);
  },
  env: environmentFrom(vars),
  print: (text) => {
    process.stdout.write(`${text}\n`);
  },
});

/** A stream that reports its errors, as stdout does. */
interface ErrorSource {
  readonly on: (event: "error", listener: (error: NodeJS.ErrnoException) => void) => unknown;
}

/**
 * When whoever reads dalbo's output stops reading (`dalbo facts list smell | head`), the next write
 * fails with EPIPE. Stop quietly then, as command-line tools do, keeping the exit code so far;
 * any other error on the stream is still thrown.
 */
export const endOnClosedPipe = (stream: ErrorSource, exit: () => void): void => {
  stream.on("error", (error) => {
    if (error.code !== "EPIPE") {
      throw error;
    }
    exit();
  });
};
