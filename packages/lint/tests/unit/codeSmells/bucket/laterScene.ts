import type { ShownWords } from "dalbo-brands";
import { fileTextSchema, type RepoPath, repoPathSchema } from "dalbo-limits";
import type { Argv } from "#src/codeSmells/asked.ts";
import { forLaterRun } from "#src/codeSmells/bucket/command.ts";
import type { LintOutput } from "#src/codeSmells/counts.ts";
import { configPrintedSchema, DESIGN } from "#src/codeSmells/lintRatchet/measured.ts";
import { DAILY_RULES } from "#src/lintCounts/dailyRules.ts";
import { found, printed, warned } from "#tests/helpers/lintOutput.ts";
import { APPROVAL } from "#tests/helpers/lists/approval.ts";

/** `pnpm counts:for-later` over a repo of one package, git and oxlint stood in (slice-023k). */

type Warned = ReturnType<typeof warned>;
export const STEPS: RepoPath = repoPathSchema.parse("packages/p/tests/one.steps.ts");
export const THIRD: RepoPath = repoPathSchema.parse("packages/p/tests/three.steps.ts");
export const OTHER: RepoPath = repoPathSchema.parse("packages/p/tests/two.steps.ts");

/** What a rule says at a line of a file, a place in it no other line has. */
export const at = (code: Warned["code"], file: RepoPath, line: 1 | 2 | 3 | 4): Warned => ({
  ...warned(code, file),
  labels: [{ span: { offset: line, length: 1, line, column: 1 } }],
});
/** Two of a step's names in one file, the later first, and one in another. */
const CAPITALS = [
  at("eslint(new-cap)", STEPS, 3),
  at("eslint(new-cap)", STEPS, 1),
  at("eslint(new-cap)", OTHER, 2),
];
/** A message worked out, and a function of ours with a capital, which is held. */
export const FINDS: readonly Warned[] = [
  ...CAPITALS,
  at("vitest(valid-expect)", STEPS, 2),
  at("eslint(new-cap)", OTHER, 4),
];
const EVEN_SO = [at("eslint(new-cap)", OTHER, 4)];

/** The smells' list, with `let` for later as a scenario's. */
export const LET_LATER: Argv[number] = JSON.stringify({
  approvedBy: [APPROVAL],
  forLater: [
    { smell: "let", laterFor: { is: "scenario-style" }, why: "a step's own", approvedBy: APPROVAL },
  ],
  rows: [],
});
const NONE_LATER = JSON.stringify({ approvedBy: [APPROVAL], rows: [] });

/** The dailies' config: each design rule on, with no options. */
const WARNED = Object.fromEntries(DESIGN.map((rule) => [rule, "warn"]));

export interface Given {
  readonly smells?: Argv[number];
  readonly smellsSaid?: LintOutput;
  readonly lintSaid?: LintOutput;
  readonly git?: "can't";
}
/** What it said, and how it ended. */
interface Said {
  readonly exit: 0 | 2;
  readonly lines: readonly ShownWords[];
}
/** What the command says, asked `argv`. */
export const laterOf = (
  { smells, smellsSaid, lintSaid, git }: Given,
  ...argv: Argv
): Promise<Said> => {
  const files = new Map([
    ["packages/p/package.json", ""],
    [STEPS, ""],
    [OTHER, ""],
    ["code-smells.approved.json", smells ?? NONE_LATER],
  ]);
  return forLaterRun(argv, {
    smells: {
      portsAt: () => ({
        readText: (path) => fileTextSchema.nullable().parse(files.get(path) ?? null),
        listPaths: () =>
          Promise.resolve(
            git === undefined ? [...files.keys()].map((path) => repoPathSchema.parse(path)) : null,
          ),
      }),
      lintAt: () => smellsSaid ?? printed([found("let", STEPS, 2)], 2, 22),
    },
    lint: {
      lintAt: () => lintSaid ?? printed(FINDS, 2, DAILY_RULES.length),
      lintBy: (_root, config, paths) =>
        printed(config.includes("eslint/new-cap") ? EVEN_SO : [], paths.length, 1),
      configAt: () => configPrintedSchema.parse(JSON.stringify({ rules: WARNED })),
    },
  });
};
