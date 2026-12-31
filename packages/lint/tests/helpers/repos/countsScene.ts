import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { delimiter, join } from "node:path";
import {
  checkResultSchema,
  counted,
  countsInOrder,
  defaultBranded,
  freeText,
  shownWords,
} from "dalbo-brands";
import type {
  checkerNameSchema,
  CheckResult,
  countedInSchema,
  countedOfSchema,
} from "dalbo-brands";
import { tempFolder } from "dalbo-vitest-preset";
import { QuickPickleWorld } from "quickpickle";
import { expect } from "vitest";
import { z } from "zod";
import { programRun } from "#bin/programRun.ts";
import { gitIn, REPO, write } from "#tests/helpers/repos/smallRepo.ts";

/** A scenario of counts-trend.feature: its folder, the results written in it, and the last command run there (slice-023h). */

export const RUNS = "historic/runs";
export const COMMITS = { first: "1".repeat(40), second: "2".repeat(40), third: "3".repeat(40) };
export type Landing = keyof typeof COMMITS;
const AT = { first: "2026-12-24", second: "2026-12-25", third: "2026-12-26" };

/** A word of a step, as it's written. */
export const stepWordSchema = defaultBranded("CountsStepWord", z.string()).schema();
export type StepWord = z.output<typeof stepWordSchema>;

/** `none`, or a number, which a step is given as one: a thing there's none of has no line. */
const saidSchema = z.union([
  z.literal("none").transform(() => null),
  z.preprocess(Number, counted("so many of a thing, as a step says it", z.int())),
]);
/** So many of a thing in a place, as a step has it. */
export interface Counted {
  readonly of: z.input<typeof countedOfSchema>;
  readonly in: z.input<typeof countedInSchema>;
  readonly many: z.input<typeof stepWordSchema>;
}
interface Result {
  readonly checker: z.input<typeof checkerNameSchema>;
  readonly counts: readonly Counted[];
  readonly oxlint?: "1.98.0" | "1.99.0";
}
/** The oxlint a result is measured by, where a step doesn't say. */
const USUAL = { oxlint: "1.98.0" };
export const resultOf = (landing: Landing, result: Result): CheckResult => {
  const { checker, counts, oxlint } = { ...USUAL, ...result };
  return checkResultSchema.parse({
    format: 1,
    checker,
    countedAt: `${AT[landing]}T00:00:00Z`,
    commit: COMMITS[landing],
    readFrom: { kind: "commit" },
    measuredBy: [`oxlint ${oxlint}`],
    passed: true,
    counts: countsInOrder(
      counts.flatMap(({ many, ...one }) => {
        const read = saidSchema.parse(many);
        return read === null ? [] : [{ ...one, many: read, needsApproval: false }];
      }),
    ),
  });
};

const scriptText = freeText("a script, as package.json has it");
const { scripts } = z
  .looseObject({
    scripts: z.looseObject({ "counts:keep": scriptText, "counts:trend": scriptText }),
  })
  .parse(JSON.parse(readFileSync(join(REPO, "package.json"), "utf8")));
const scriptSchema = z.enum(["counts:keep", "counts:trend"]);

/** What the stand-in git is told, for what a scenario says of the project. */
type GitSays = "changed" | "can't list" | "all is well";

type At = ReturnType<typeof join>;
type Written = z.input<typeof stepWordSchema>;
export interface Scene {
  /** A file of the scenario's folder, written. */
  readonly write: (path: At, text: Written) => void;
  readonly read: (path: At) => StepWord;
  readonly isThere: (path: At) => ReturnType<typeof existsSync>;
  readonly gitSays: (how: GitSays) => void;
  /** `pnpm counts:trend …`, by the script this repo's package.json has. */
  readonly run: (command: Written) => Promise<void>;
  readonly exit: () => StepWord | undefined;
  readonly lines: () => readonly Written[];
}
export const sceneIn = (top: At): Scene => {
  const [root, git] = [join(top, "repo"), join(top, "git")];
  mkdirSync(root);
  gitIn(git);
  const last = new Map<"exit" | "said" | "git", StepWord>();
  return {
    write: (path, text) => {
      write(join(root, path), shownWords(text));
    },
    read: (path) => stepWordSchema.parse(readFileSync(join(root, path), "utf8")),
    isThere: (path) => existsSync(join(root, path)),
    gitSays: (how) => {
      last.set("git", stepWordSchema.parse(how));
    },
    run: async (command) => {
      const [, script, ...words] = command
        .replace("<first commit>", COMMITS.first)
        .replace("<second commit>", COMMITS.second)
        .split(" ");
      const [node, program = ""] = scripts[scriptSchema.parse(script)].split(" ");
      expect(node).toBe("node");
      const PATH = [git, process.env.PATH ?? ""].join(delimiter);
      const env = { ...process.env, PATH, STAND_IN_GIT: last.get("git") ?? "all is well" };
      const { exit, stdout, stderr } = await programRun(
        process.execPath,
        [join(REPO, program), ...words],
        { cwd: root, env },
      );
      last.set("exit", stepWordSchema.parse(String(exit)));
      last.set("said", stepWordSchema.parse(`${stdout}${stderr}`.trimEnd()));
    },
    exit: () => last.get("exit"),
    lines: () => (last.get("said") ?? "").split("\n"),
  };
};

/** The scenarios' world: each has a scene of its own. */
export class CountsWorld extends QuickPickleWorld {
  readonly scene = sceneIn(tempFolder("dalbo-counts-"));
}
/** As much of it as a step is given. */
export interface Told {
  readonly scene: Scene;
}

export const keepResult = ({ scene }: Told, landing: Landing, result: Result): void => {
  const { commit, checker, ...rest } = resultOf(landing, result);
  scene.write(join(RUNS, commit, `${checker}.json`), JSON.stringify({ commit, checker, ...rest }));
};
