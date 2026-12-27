import { spawn } from "node:child_process";
import { once } from "node:events";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { delimiter, join } from "node:path";
import { vi } from "vitest";
import { z } from "zod";
import { fileTextSchema } from "#src/quick/quick.contract.ts";
import { endsWithSuite } from "#src/inTests/endsWithSuite.ts";
import { PROGRAM_LIMIT_MS } from "#src/inTests/programLimit.ts";
import { tempFolder } from "#src/inTests/tempFolders.ts";

/** `check.ts` as a process, in a folder of its own, with a moon that stands in (slices 047a and 047b). */

const BIN = join(import.meta.dirname, "..", "..", "..", "bin", "check.ts");
const GIVEN = "given.jsonl";
const REAL = "real.pid";
const TOLD = "real.told";
const BEGUN = "begun.txt";
export const REPORT = join(".moon", "cache", "runReport.json");
export const KEPT = join(".check", "numbers");

/**
 * What moon does in a stage. `silent` says all is well and writes no report; one that `shrugs` is told to stop and says all is well. Where
 * it's `stopped-after`, moon passes, and `check.ts` is told to stop as it reads that report: between this stage and the next.
 */
type Does = "passes" | "fails" | "silent" | "waits" | "shrugs" | "stopped-after";
interface Plan {
  readonly static: Does;
  readonly tests: Does;
}

/** It writes down what it's given, then does as the case says for the stage whose checks it's given. */
const moonThat = (plan: Plan) => `#!${process.execPath}
const { spawnSync } = require("node:child_process");
const { appendFileSync, mkdirSync, writeFileSync } = require("node:fs");
const words = process.argv.slice(2);
const stage = words.includes(":typecheck") ? "static" : "tests";
const does = ${JSON.stringify(plan)}[stage];
appendFileSync("${GIVEN}", JSON.stringify({ words, run: process.env.DALBO_TEST_RUN ?? null }) + "\\n");
const report = (status) => {
  mkdirSync(".moon/cache", { recursive: true });
  const actions = [{ label: "RunTask(root:" + stage + ")", status }];
  writeFileSync("${REPORT}", JSON.stringify({ status: "completed", actions }));
};
if (does === "passes" || does === "stopped-after") report("passed");
if (does === "fails") { report("failed"); process.exit(3); }
if (does === "shrugs") {
  process.on("SIGTERM", (signal) => { writeFileSync("${TOLD}", signal); report("passed"); process.exit(0); });
  setTimeout(() => {}, 30_000);
  writeFileSync("${REAL}", String(process.pid));
}
if (does === "waits") spawnSync(process.execPath, ["real.js"], { stdio: "inherit" });
`;
/** As the real moon: started by a small program that waits for it. Told to stop, it takes a moment over it and says all is well. */
const REAL_MOON = `const { writeFileSync } = require("node:fs");
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"])
  process.on(signal, () => {
    writeFileSync("${TOLD}", signal);
    setTimeout(() => process.exit(0), 300);
  });
setTimeout(() => {}, 30_000);
writeFileSync("${REAL}", String(process.pid));
`;

/**
 * Loaded before `check.ts`: a stop sent to itself as the static stage's kept report is read, so it's always at the same place. And each
 * program it starts is written down, since a moon that's stopped as it begins never says it began.
 */
const STOPS_ITSELF = `import children from "node:child_process";
import fs from "node:fs";
import { syncBuiltinESMExports } from "node:module";
const read = fs.readFileSync;
fs.readFileSync = (path, ...how) => {
  if (String(path).endsWith("check-static.json")) process.kill(process.pid, "SIGTERM");
  return read(path, ...how);
};
const start = children.spawn;
children.spawn = (program, ...how) => {
  fs.appendFileSync("${BEGUN}", program + "\\n");
  return start(program, ...how);
};
syncBuiltinESMExports();
`;

const givenSchema = z.object({ words: z.array(z.string()), run: z.string().nullable() });
const pidSchema = z.string().min(1).transform(Number);

/** As a last run left it: moon's report, and both stages' kept. */
const leftBehind = (folder: ReturnType<typeof tempFolder>) => {
  const old = JSON.stringify({ status: "completed", actions: [] });
  mkdirSync(join(folder, ".moon", "cache"), { recursive: true });
  mkdirSync(join(folder, KEPT), { recursive: true });
  writeFileSync(join(folder, REPORT), old);
  writeFileSync(join(folder, KEPT, "check-static.json"), old);
  writeFileSync(join(folder, KEPT, "check-tests.json"), old);
};

/** What a file has, or null where there's none. */
const textAt = (path: ReturnType<typeof join>) =>
  existsSync(path) ? fileTextSchema.parse(readFileSync(path, "utf8")) : null;

export const started = (plan: Plan, ...typed: Parameters<typeof join>) => {
  const folder = tempFolder("check-bin-");
  leftBehind(folder);
  writeFileSync(join(folder, "moon"), moonThat(plan), { mode: 0o755 });
  writeFileSync(join(folder, "real.js"), REAL_MOON);
  writeFileSync(join(folder, "stops.mjs"), STOPS_ITSELF);
  const first = plan.static === "stopped-after" ? ["--import", "./stops.mjs"] : [];
  const { DALBO_TEST_RUN: _run, ...env } = process.env;
  const child = endsWithSuite(
    spawn(process.execPath, [...first, BIN, ...typed], {
      cwd: folder,
      env: { ...env, PATH: [folder, process.env["PATH"]].join(delimiter) },
      stdio: ["ignore", "pipe", "ignore"],
    }),
  );
  const said: ReturnType<typeof fileTextSchema.parse>[] = [];
  child.stdout.setEncoding("utf8").on("data", (text) => {
    said.push(fileTextSchema.parse(text));
  });
  return {
    child,
    ended: once(child, "close"),
    /** Before its output closes, which a moon left behind would hold open. */
    exited: once(child, "exit"),
    /** The lines it said, once it has ended. */
    lines: () => said.join("").trimEnd().split("\n"),
    /** Each start of moon, in order: its words, and DALBO_TEST_RUN. */
    starts: () => {
      const path = join(folder, GIVEN);
      if (!existsSync(path)) return [];
      const lines = readFileSync(path, "utf8").trimEnd().split("\n");
      return lines.map((line) => givenSchema.parse(JSON.parse(line)));
    },
    /** A stage's kept report, or null where there's none. */
    kept: (name: "check-static.json" | "check-tests.json") => textAt(join(folder, KEPT, name)),
    /** Each program `check.ts` started, where the case is `stopped-after`. */
    begun: () => textAt(join(folder, BEGUN)),
    /** The signal the real moon was told to stop by; null where it was told nothing. */
    told: () => textAt(join(folder, TOLD)),
    /** The real moon's pid, once it has begun. */
    real: () =>
      vi.waitFor(
        () => pidSchema.parse(readFileSync(join(folder, REAL), "utf8")),
        PROGRAM_LIMIT_MS / 2,
      ),
  };
};

export const isThere = (pid: z.output<typeof pidSchema>) => {
  try {
    return process.kill(pid, 0);
  } catch {
    return false;
  }
};
