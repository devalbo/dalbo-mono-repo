import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { delimiter, join } from "node:path";
import {
  checkerNameSchema,
  checkResultSchema,
  countedInSchema,
  countedOfSchema,
  countsInOrder,
  defaultBranded,
  shownWords,
} from "dalbo-brands";
import { tempFolder } from "dalbo-vitest-preset";
import { QuickPickleWorld } from "quickpickle";
import { expect } from "vitest";
import { z } from "zod";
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
const saidSchema = z.union([z.literal("none").transform(() => null), z.coerce.number().int()]);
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
export const resultOf = (landing: Landing, { checker, counts, oxlint = "1.98.0" }: Result) =>
  checkResultSchema.parse({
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

const { scripts } = z
  .looseObject({
    scripts: z.looseObject({ "counts:keep": z.string(), "counts:trend": z.string() }),
  })
  .parse(JSON.parse(readFileSync(join(REPO, "package.json"), "utf8")));
const scriptSchema = z.enum(["counts:keep", "counts:trend"]);

/** What the stand-in git is told, for what a scenario says of the project. */
type GitSays = "changed" | "can't list" | "all is well";

export const sceneIn = (top: ReturnType<typeof join>) => {
  const [root, git] = [join(top, "repo"), join(top, "git")];
  mkdirSync(root);
  gitIn(git);
  const last = new Map<"exit" | "said" | "git", StepWord>();
  return {
    /** A file of the scenario's folder, written. */
    write: (path: ReturnType<typeof join>, text: z.input<typeof stepWordSchema>) => {
      write(join(root, path), shownWords(text));
    },
    read: (path: ReturnType<typeof join>) =>
      stepWordSchema.parse(readFileSync(join(root, path), "utf8")),
    isThere: (path: ReturnType<typeof join>) => existsSync(join(root, path)),
    gitSays: (how: GitSays) => {
      last.set("git", stepWordSchema.parse(how));
    },
    /** `pnpm counts:trend …`, by the script this repo's package.json has. */
    run: (command: z.input<typeof stepWordSchema>) => {
      const [, script, ...words] = command
        .replace("<first commit>", COMMITS.first)
        .replace("<second commit>", COMMITS.second)
        .split(" ");
      const [node, program = ""] = scripts[scriptSchema.parse(script)].split(" ");
      expect(node).toBe("node");
      const PATH = [git, process.env["PATH"] ?? ""].join(delimiter);
      const env = { ...process.env, PATH, STAND_IN_GIT: last.get("git") ?? "all is well" };
      const { status, stdout, stderr } = spawnSync(
        process.execPath,
        [join(REPO, program), ...words],
        { cwd: root, encoding: "utf8", env },
      );
      last.set("exit", stepWordSchema.parse(String(status)));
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
  readonly scene: Readonly<ReturnType<typeof sceneIn>>;
}

export const keepResult = ({ scene }: Told, landing: Landing, result: Result) => {
  const { commit, checker, ...rest } = resultOf(landing, result);
  scene.write(join(RUNS, commit, `${checker}.json`), JSON.stringify({ commit, checker, ...rest }));
};
