import { type ChildProcess, spawn } from "node:child_process";
import { closeSync, openSync, readFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { join } from "node:path";
import { onTestFinished } from "vitest";
import { endsWithSuite } from "dalbo-vitest-preset";
import { defaultBranded, freeText, type Inferred } from "dalbo-brands";
import { z } from "zod";
import type { FolderPath } from "#src/node/places.ts";
import { REPO, VITEST } from "./madeUpRepo.ts";

/** Real suites and commands under a home made for the test, and what they wrote (slice-031h2, cases marked P). */

/** This computer's cores, and what all its suites may have between them with no settings file. */
export const CORES = availableParallelism();
export const IN_ALL = Math.max(1, Math.floor(CORES * 0.95));

/** All a program or a file has in it, however many lines. */
const textSchema = defaultBranded("TextWritten", z.string()).schema();
type Text = Inferred<typeof textSchema>;

export interface Started {
  readonly child: ChildProcess;
  /** All it has written so far, to either. */
  readonly wrote: () => Text;
  readonly ended: Promise<ChildProcess["exitCode"]>;
}
type Env = Readonly<NodeJS.ProcessEnv>;

const wordSchema = freeText("a word a program is started with, or a part of a path");
const wordsSchema = z.array(wordSchema);
type Words = Readonly<z.input<typeof wordsSchema>>;

/** A file's text; nothing where it isn't there. */
export const textAt = (...path: Words): Text => {
  const file = join(...wordsSchema.parse(path));
  try {
    return textSchema.parse(readFileSync(file, "utf8"));
  } catch {
    return textSchema.parse("");
  }
};

/** Nothing of the run this test is in: that has workers, a run and a home of its own. */
const envUnder = (home: FolderPath, more: Env): NodeJS.ProcessEnv => {
  const bins = join(REPO, "node_modules", ".bin");
  return {
    HOME: home,
    PATH: `${more.PATH ?? ""}:${bins}:${process.env.PATH ?? ""}`,
    TMPDIR: process.env.TMPDIR,
    NO_COLOR: "1",
    ...Object.fromEntries(Object.entries(more).filter(([name]) => name !== "PATH")),
  };
};

const FILES_MADE = { many: 0 };
/** `args` run by Node in `cwd`, what it writes kept in a file under the home. It's stopped with the test. */
export const started = (
  home: FolderPath,
  cwd: FolderPath,
  words: Words,
  more: Env = {},
): Started => {
  const [program, ...args] = wordsSchema.parse(words);
  FILES_MADE.many += 1;
  const file = join(home, `wrote-${FILES_MADE.many}.txt`);
  const to = openSync(file, "a");
  const child = endsWithSuite(
    spawn(program ?? process.execPath, args, {
      cwd,
      env: envUnder(home, more),
      stdio: ["ignore", to, to],
    }),
  );
  closeSync(to);
  onTestFinished(() => void child.kill("SIGKILL"));
  const ended = new Promise<ChildProcess["exitCode"]>((resolve) => {
    child.on("close", resolve);
  });
  return { child, wrote: () => textAt(file), ended };
};

/** Vitest in the made-up package, as a person or moon starts it. */
export const suiteIn = (home: FolderPath, made: FolderPath, args: Words, more: Env = {}): Started =>
  started(
    home,
    made,
    [process.execPath, VITEST, ...args, "--reporter=default", "--reporter=./settled.mjs"],
    more,
  );
