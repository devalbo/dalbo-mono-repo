import { spawn } from "node:child_process";
import { mkdirSync, realpathSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { type FilePath, filePathSchema } from "dalbo-facts";
import { programExitSchema, programSaidSchema, type StartsProgram } from "dalbo-version-control";
import { tempFolder } from "dalbo-vitest-preset";
import type { StepWord } from "./words.ts";

/**
 * A throwaway folder with a person's settings of its own: **the one place in any test that starts git itself** (slice-066, Design 12; devalbo,
 * 2026-12-29T15:41:24.687Z: "ok for one change to allow real git"). What it starts knows no other home, asks nobody anything, and can fetch
 * from nowhere but a folder.
 */

/** Variables beside a program's own. */
type Given = Readonly<Record<StepWord, StepWord>>;
export interface Place {
  readonly root: FilePath;
  /** Programs started as a person here starts them, `given` with it. */
  readonly startsWith: (given: Given) => StartsProgram;
  /** The time of whatever is made next: a minute after the last. */
  readonly nextMinute: () => Given;
  /** Some minutes go by. */
  readonly passes: (minutes: Moment) => void;
}
type Moment = ReturnType<typeof Date.now>;

/**
 * Every `GIT_…` that the test was started with is dropped: git gives a hook `GIT_DIR`, which wins over the folder, so a commit made here would go
 * into the repo that's being committed to (tried by cl-rv1). git looks for a repo no higher than `root`.
 */
const variablesAt = (root: FilePath): Given => {
  const home = join(root, "home");
  const kept = Object.entries(process.env).flatMap(([name, value]) =>
    value === undefined || name.startsWith("GIT_") ? [] : [[name, value] as const],
  );
  return {
    ...Object.fromEntries(kept),
    HOME: home,
    XDG_CONFIG_HOME: join(home, ".config"),
    GIT_CONFIG_GLOBAL: join(home, "person"),
    GIT_CONFIG_SYSTEM: join(home, "system"),
    GIT_CEILING_DIRECTORIES: root,
    GIT_ALLOW_PROTOCOL: "file",
    GIT_TERMINAL_PROMPT: "0",
    GIT_ASKPASS: "false",
    SSH_ASKPASS: "false",
    GIT_EDITOR: "true",
    LC_ALL: "C",
  };
};

const startsIn =
  (env: Given): StartsProgram =>
  ([program = "", ...words], cwd, input) =>
    new Promise((resolve, reject) => {
      const child = spawn(program, words, { cwd, env, stdio: ["pipe", "pipe", "pipe"] });
      const [out, err]: readonly Buffer[][] = [[], []];
      child.stdout.on("data", (chunk: Buffer) => out?.push(chunk));
      child.stderr.on("data", (chunk: Buffer) => err?.push(chunk));
      child.on("error", reject);
      // One that ends without reading what it's given has said why by its exit.
      child.stdin.on("error", () => {});
      child.stdin.end(input ?? "");
      child.on("close", (code) => {
        resolve({
          code: programExitSchema.parse(code),
          stdout: programSaidSchema.parse(Buffer.concat(out ?? []).toString("utf8")),
          stderr: programSaidSchema.parse(Buffer.concat(err ?? []).toString("utf8")),
        });
      });
    });

/** Who commits here, and that git tidies nothing by itself while a test looks. */
const PERSON = `[user]
	name = A Person
	email = person@example.invalid
[gc]
	auto = 0
[maintenance]
	auto = false
`;
/** In seconds: noon, 2026-01-01. */
const BEGINS = 1_767_268_800;
const MINUTE = 60;

export const newPlace = (): Place => {
  const root = filePathSchema.parse(realpathSync(tempFolder("versions-")));
  mkdirSync(join(root, "home"));
  writeFileSync(join(root, "home", "person"), PERSON);
  const env = variablesAt(root);
  const clock = { minutes: 0 };
  return {
    root,
    startsWith: (given) => startsIn({ ...env, ...given }),
    passes: (minutes) => {
      clock.minutes += minutes;
    },
    nextMinute: () => {
      clock.minutes += 1;
      const at = `@${String(BEGINS + clock.minutes * MINUTE)} +0000`;
      return { GIT_AUTHOR_DATE: at, GIT_COMMITTER_DATE: at };
    },
  };
};
