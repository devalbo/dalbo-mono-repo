import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { appendFile, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { setTimeout as wait } from "node:timers/promises";
import { describe, expect, it } from "vitest";
import { type FreeText, freeTextSchema } from "dalbo-brands";
import {
  type FilePath,
  filePathSchema,
  type FileText,
  fileTextSchema,
  JSONL_FS,
} from "dalbo-facts";
import {
  AS,
  filesUnder,
  journalOf,
  loggedIn,
  logsOf,
  passed,
  rootOf,
  saidBy,
  setUpJson,
  withoutRan,
} from "#tests/helpers/jsonStoreHeld.ts";
import { BIN, dalbo, storeOf } from "#tests/helpers/realDalbo.ts";

/**
 * slice-003a3's JSON store when something went wrong: a write stopped partway, two at once, a line
 * gone bad (cl-rv1's verification, J3, J7, J8). Each is expected to fail until its code is there.
 * Each prints what every process said when it fails (the style guide, 3).
 */

const SPAWNS_MS = 120_000;
const LOG = "slices/slice-001/slice.log.jsonl";
const logOf = (workspace: FilePath): FilePath => filePathSchema.parse(join(logsOf(workspace), LOG));

/** A JSON store with one slice, its state set: two lines in its log. */
const withTwoLines = async (): Promise<FilePath> => {
  const workspace = await setUpJson(JSONL_FS);
  const ran = await dalbo(workspace, ["slice", "add", "--name", "one"], AS);
  passed(ran);
  const set = await dalbo(workspace, ["slice", "set", "slice-001", "--state", "building"], AS);
  passed(set);
  return workspace;
};

type Two = readonly [first: FileText, second: FileText];
/** The log's two lines, as `withTwoLines` left them. */
const linesOf = async (workspace: FilePath): Promise<Two> => {
  const contents = await readFile(logOf(workspace), "utf8");
  const [first = "", second = "", ...rest] = contents.split("\n");
  expect(rest).toStrictEqual([""]);
  return [fileTextSchema.parse(first), fileTextSchema.parse(second)];
};

describe("a write stopped partway (J3)", () => {
  // Once a command, however often it reads the log (Design 3, amended 2026-12-15).
  it(
    "a torn last line is dropped and said once, and the next write's line is its own",
    async () => {
      const workspace = await withTwoLines();
      const torn = '{"atTime":"2026-12-14T01:23:45.678Z","author":"é';
      await appendFile(logOf(workspace), torn);
      const read = await dalbo(workspace, ["slices"], AS);
      expect(read.code, saidBy(read)).toBe(0);
      const bytes = String(new TextEncoder().encode(torn).length);
      const words = `dalbo: store/${LOG}: its last line was torn, a write stopped partway; dropped (${bytes} bytes)`;
      expect(
        read.stderr.split("\n").filter((line) => line === words),
        saidBy(read),
      ).toHaveLength(1);
      const ran = await dalbo(
        workspace,
        ["slice", "set", "slice-001", "--owner", "cl-rv1", "--note", "after"],
        AS,
      );
      const write = passed(ran);
      const logged = await loggedIn(workspace);
      const lines = withoutRan(logged).filter((line) => line.includes("after"));
      expect(lines, saidBy(read, write)).toHaveLength(1);
    },
    SPAWNS_MS,
  );
});

describe("a journal left by a stopped write (J3)", () => {
  it(
    "a whole journal is replayed where its facts are missing, each once, and removed",
    async () => {
      const workspace = await withTwoLines();
      const logged = await loggedIn(workspace);
      const before = withoutRan(logged);
      const [first, second] = await linesOf(workspace);
      // Stopped after the journal and the first append: the journal holds both and its count (the
      // build's form, journal.ts: Design 3 says only "written whole"), the log one.
      await writeFile(journalOf(workspace), `${first}\n${second}\n{"rows":2}\n`);
      await writeFile(logOf(workspace), `${first}\n`);
      const read = await dalbo(workspace, ["slices"], AS);
      expect(read.stdout, saidBy(read)).toMatch(/slice-001 .*building/u);
      const after = await loggedIn(workspace);
      expect(withoutRan(after), saidBy(read)).toStrictEqual(before);
      expect(existsSync(journalOf(workspace)), saidBy(read)).toBe(false);
    },
    SPAWNS_MS,
  );

  it.each([
    ["stopped mid-line", ([, second]: Two) => second.slice(0, -10)],
    ["stopped at a line's end, before its count", (lines: Two) => `${lines.join("\n")}\n`],
  ])(
    "a torn journal, %s, is removed, nothing of it kept",
    async (_, tornOf) => {
      const workspace = await withTwoLines();
      const [first, second] = await linesOf(workspace);
      await writeFile(journalOf(workspace), tornOf([first, second]));
      await writeFile(logOf(workspace), `${first}\n`);
      const read = await dalbo(workspace, ["slices"], AS);
      expect(read.code, saidBy(read)).toBe(0);
      const contents = await readFile(logOf(workspace), "utf8");
      expect(contents, saidBy(read)).toBe(`${first}\n`);
      expect(existsSync(journalOf(workspace)), saidBy(read)).toBe(false);
    },
    SPAWNS_MS,
  );
});

describe("a real write killed (J3)", () => {
  it(
    "killed when its journal appears, its facts are all there after, or none",
    async () => {
      const workspace = await withTwoLines();
      const { NO_COLOR: _color, FORCE_COLOR: _force, ...shell } = process.env;
      for (let round = 1; round <= 3; round += 1) {
        const name = `killed-${String(round)}`;
        const child = spawn(process.execPath, [BIN, "slice", "add", "--name", name], {
          cwd: workspace,
          env: { ...shell, ...AS, DALBO_STORE: "", TEST_DALBO_STORE_DIR: storeOf(workspace) },
          stdio: "ignore",
        });
        const ended = new Promise<FreeText>((resolve) => {
          child.once("exit", (code, signal) => {
            const how = `exit ${String(code)}, signal ${String(signal)}`;
            resolve(freeTextSchema.parse(`round ${String(round)}: ${how}`));
          });
        });
        while (child.exitCode === null && !existsSync(journalOf(workspace))) await wait(0);
        child.kill("SIGKILL");
        const how = await ended;
        const read = await dalbo(workspace, ["slices"], AS);
        const said = `${how}\n${saidBy(read)}`;
        expect(read.code, said).toBe(0);
        const logged = await loggedIn(workspace);
        const kept = logged.filter(({ fact }) => fact["sliceName"] === name);
        expect(kept.length, said).toBeLessThanOrEqual(1);
        expect(read.stdout.includes(name), said).toBe(kept.length === 1);
        expect(existsSync(journalOf(workspace)), said).toBe(false);
      }
    },
    SPAWNS_MS,
  );
});

describe("commands at once on one store (J7)", () => {
  it(
    "each ends with its facts all there, once, or refused STORE_LOCKED with none",
    async () => {
      const workspace = await setUpJson(JSONL_FS);
      const names = Array.from({ length: 6 }, (_none, at) => `at-once-${String(at)}`);
      const runs = await Promise.all(
        names.map((name) => dalbo(workspace, ["slice", "add", "--name", name], AS)),
      );
      const said = saidBy(...runs);
      // Throws on a line joined to another.
      const logged = await loggedIn(workspace);
      expect(new Set(logged.map(({ fact }) => fact.id)).size, said).toBe(logged.length);
      for (const [at, run] of runs.entries()) {
        const held = logged.filter(({ fact }) => fact["sliceName"] === names[at]);
        if (run.code !== 0) expect(run.stdout, said).toMatch(/^dalbo: STORE_LOCKED: /u);
        expect(held.length, said).toBe(run.code === 0 ? 1 : 0);
      }
      expect(
        runs.some((run) => run.code === 0),
        said,
      ).toBe(true);
    },
    SPAWNS_MS,
  );
});

/** Three ways a line before the last goes bad (Design 3, amended at `7bf8478`). */
const BAD = [
  { how: "not JSON", broken: (line: FileText) => line.slice(0, -5) },
  {
    how: "JSON not valid for its kind",
    broken: (line: FileText) => line.replace('"sliceName":"one"', '"sliceName":7'),
  },
  {
    how: "a merge's markers",
    broken: (line: FileText) => `<<<<<<< HEAD\n${line}\n=======\n${line}\n>>>>>>> other`,
  },
];

describe("a bad line before the last (J8)", () => {
  it.each(BAD)(
    "$how: a read and a write refused, the log, line and ways out named, nothing changed",
    async ({ broken }) => {
      const workspace = await withTwoLines();
      const [first, second] = await linesOf(workspace);
      expect(broken(first)).not.toBe(first);
      await writeFile(logOf(workspace), `${broken(first)}\n${second}\n`);
      const before = await filesUnder(rootOf(workspace));
      const ran = await dalbo(workspace, ["slices"], AS);
      const added = await dalbo(workspace, ["slice", "add", "--name", "refused"], AS);
      const runs = [ran, added];
      for (const run of runs) {
        expect(run.code, saidBy(run)).toBe(2);
        expect(run.stdout).toMatch(/^dalbo: STORE_UNREADABLE: /u);
        expect(run.stdout).toContain(`store/${LOG}`);
        expect(run.stdout).toMatch(/line 1\b/u);
        expect(run.stdout).toContain("git log -p");
        expect(run.stdout).toContain("facts copy");
      }
      const files = await filesUnder(rootOf(workspace));
      expect(files, saidBy(...runs)).toStrictEqual(before);
    },
    SPAWNS_MS,
  );
});
