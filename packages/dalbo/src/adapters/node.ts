import { spawn } from "node:child_process";
import { access, readFile } from "node:fs/promises";
import { factsOver } from "./facts.ts";
import { gitOver } from "./git.ts";
import { storeFolderSchema } from "../facts/storeWhere.ts";
import {
  type Context,
  type Environment,
  type Files,
  filePathSchema,
  fileTextSchema,
  type ProcessOutput,
  type Processes,
  toolOutputSchema,
} from "./ports.ts";

export const nodeProcesses: Processes = {
  run: (tool, args, cwd) =>
    new Promise<ProcessOutput>((resolve, reject) => {
      const child = spawn(tool, args, { cwd, stdio: ["ignore", "pipe", "pipe"] });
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
          stdout: toolOutputSchema.parse(Buffer.concat(stdout).toString("utf8")),
          stderr: toolOutputSchema.parse(Buffer.concat(stderr).toString("utf8")),
        });
      });
    }),
};

export const nodeFiles: Files = {
  readText: async (path) => fileTextSchema.parse(await readFile(path, "utf8")),
  exists: (path) =>
    access(path).then(
      () => true,
      () => false,
    ),
};

/** The variables dalbo reads. */
type VarName = "HOME" | "DALBO_STORE_DIR" | "TEST_DALBO_STORE_DIR";

/** A variable as dalbo takes it: unset and empty are both none. */
const setIn = (vars: Readonly<Record<string, string | undefined>>, name: VarName) => {
  const value = vars[name];
  return value === undefined || value === "" ? null : value;
};

/** The environment as dalbo reads it, from a process's variables, parsed at once. */
export const environmentFrom = (
  vars: Readonly<Record<string, string | undefined>>,
): Environment => {
  const home = setIn(vars, "HOME");
  if (home === null) {
    throw new Error("dalbo: HOME is not set");
  }
  const folder = (name: VarName) => {
    const value = setIn(vars, name);
    return value === null ? null : storeFolderSchema.parse(value);
  };
  return {
    home: filePathSchema.parse(home),
    storeDir: folder("DALBO_STORE_DIR"),
    testStoreDir: folder("TEST_DALBO_STORE_DIR"),
  };
};

export const nodeContext = (vars: Readonly<Record<string, string | undefined>>): Context => ({
  processes: nodeProcesses,
  files: nodeFiles,
  git: gitOver(nodeProcesses),
  facts: factsOver(process),
  now: () => Date.now(),
  env: environmentFrom(vars),
  print: (words) => {
    process.stdout.write(`${words}\n`);
  },
});
