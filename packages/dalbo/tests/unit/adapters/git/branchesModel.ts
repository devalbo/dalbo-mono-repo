import type { z } from "zod";
import { branchNameSchema, type FilePath, planPathSchema } from "dalbo-facts";
import type { ProcessOutput, toolArgSchema } from "#src/adapters/ports.ts";
import { type Runner, runnerOver } from "#src/adapters/git/runner.ts";
import type { BranchAsked } from "#src/facts/landing/landing.contract.ts";
import { noProcesses, out } from "#tests/helpers/git/scriptedGit.ts";

/**
 * A git that knows its branches, what's on each line, and which plans, and answers slice-059's three commands, word for word. It refuses any other, so a
 * tag that has a branch's name, or a folder below the top, can't be answered by a command that would get them wrong.
 */

type BranchWritten = z.input<typeof branchNameSchema>;
type CommandWritten = z.input<typeof toolArgSchema>;

/** What a line has: the branches whose every commit is on it, itself apart, and the plans of those that brought theirs. */
export interface LineHas {
  readonly merged: readonly BranchWritten[];
  readonly plansOf: readonly BranchWritten[];
}

export interface RepoHas {
  readonly branches: readonly BranchWritten[];
  readonly lines: Readonly<Record<BranchWritten, LineHas>>;
  /** Commands that begin so fail, as git does on a repo it can't read. */
  readonly failing?: CommandWritten;
}

const EACH_BRANCH = "for-each-ref --format=%(refname:lstrip=2) refs/heads";
const MERGED =
  /^for-each-ref --merged=refs\/heads\/(?<line>\S+) --format=%\(refname:lstrip=2\) refs\/heads$/u;
const PLANS =
  /^ls-tree -r --full-tree --name-only refs\/heads\/(?<line>\S+) -- (?<plans>\S+(?: \S+)*)$/u;

const planWritten = (branch: BranchWritten) => `docs/dalbo/plans/${branch}.md`;

/** A branch asked of, begun on `onto`, its plan named as it is. */
export const askedOf = (branch: BranchWritten, onto: BranchWritten): BranchAsked => ({
  branch: branchNameSchema.parse(branch),
  onto: branchNameSchema.parse(onto),
  plan: planPathSchema.parse(planWritten(branch)),
});

const BAD_OBJECT = out("", 128, "fatal: malformed object name");

/** What `answer` makes of a line's own, or git's refusal where the line isn't there. */
const ofLine = (
  has: RepoHas,
  line: BranchWritten,
  answer: (on: LineHas) => readonly CommandWritten[],
): ProcessOutput =>
  has.branches.includes(line)
    ? out(answer(has.lines[line] ?? { merged: [], plansOf: [] }).join("\n"))
    : BAD_OBJECT;

/** The plans of `on` that are among `asked`, as git prints them. */
const plansAmong = (on: LineHas, asked: ReadonlySet<CommandWritten>) =>
  on.plansOf.map((branch) => planWritten(branch)).filter((plan) => asked.has(plan));

/** What git prints of `command`, or null for one that isn't of the three. */
const answerOf = (has: RepoHas, command: CommandWritten): ProcessOutput | null => {
  if (command === EACH_BRANCH) return out(has.branches.join("\n"));
  const { line: mergedLine } = MERGED.exec(command)?.groups ?? {};
  if (mergedLine !== undefined) {
    return ofLine(has, mergedLine, ({ merged }) => [mergedLine, ...merged]);
  }
  const { line, plans } = PLANS.exec(command)?.groups ?? {};
  if (line === undefined || plans === undefined) return null;
  const asked = new Set(plans.split(" "));
  return ofLine(has, line, (on) => plansAmong(on, asked));
};

const CANT_READ = out("", 128, "fatal: bad config line 1");

/** Whether `command` is one that fails. */
const fails = ({ failing }: RepoHas, command: CommandWritten) =>
  failing !== undefined && command.startsWith(failing);

/** A command it was asked, and where. */
export interface CommandSeen {
  readonly command: CommandWritten;
  readonly cwd: FilePath;
}

/** A runner over that git, and each command it's asked. */
export interface ModelGit {
  readonly runner: Runner;
  readonly seen: readonly CommandSeen[];
}

export const gitThatHas = (has: RepoHas): ModelGit => {
  const seen: CommandSeen[] = [];
  const runner = runnerOver({
    ...noProcesses(),
    run: (_tool, args, cwd) => {
      const command = args.join(" ");
      seen.push({ command, cwd });
      const answer = fails(has, command) ? CANT_READ : answerOf(has, command);
      return answer === null
        ? Promise.reject(new Error(`not one of the three: git ${command}`))
        : Promise.resolve(answer);
    },
  });
  return { runner, seen };
};
