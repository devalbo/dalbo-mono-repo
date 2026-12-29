import { branchNameSchema, planPathSchema } from "dalbo-facts";
import type { BranchAsked, programWordSchema, StartsProgram } from "dalbo-version-control";
import type { z } from "zod";
import { ended, type GitAsked, gitThat, printed } from "#tests/helpers/scriptedGit.ts";

/**
 * A git that knows its branches, what's on each line, and which plans, and answers slice-059's three commands, word for word. It refuses any other, so a
 * tag that has a branch's name, or a folder below the top, can't be answered by a command that would get them wrong.
 */

type BranchWritten = z.input<typeof branchNameSchema>;
type CommandWritten = z.input<typeof programWordSchema>;
type Ended = Awaited<ReturnType<StartsProgram>>;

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

/** What `answer` makes of a line's own, or git's refusal where the line isn't there. */
const ofLine = (
  has: RepoHas,
  line: BranchWritten,
  answer: (on: LineHas) => readonly CommandWritten[],
): Ended =>
  has.branches.includes(line)
    ? printed(answer(has.lines[line] ?? { merged: [], plansOf: [] }).join("\n"))
    : ended(128, "fatal: malformed object name");

/** The plans of `on` that are among `asked`, as git prints them. */
const plansAmong = (on: LineHas, asked: ReadonlySet<CommandWritten>) =>
  on.plansOf.map((branch) => planWritten(branch)).filter((plan) => asked.has(plan));

/** What git prints of `command`, or null for one that isn't of the three. */
const answerOf = (has: RepoHas, command: CommandWritten): Ended | null => {
  if (command === EACH_BRANCH) return printed(has.branches.join("\n"));
  const { line: mergedLine } = MERGED.exec(command)?.groups ?? {};
  if (mergedLine !== undefined) {
    return ofLine(has, mergedLine, ({ merged }) => [mergedLine, ...merged]);
  }
  const { line, plans } = PLANS.exec(command)?.groups ?? {};
  if (line === undefined || plans === undefined) return null;
  const asked = new Set(plans.split(" "));
  return ofLine(has, line, (on) => plansAmong(on, asked));
};

/** Whether `command` is one that fails. */
const fails = ({ failing }: RepoHas, command: CommandWritten) =>
  failing !== undefined && command.startsWith(failing);

/** What's committed is only ever read as it was committed. */
const AS_COMMITTED = "--no-replace-objects ";

export const gitThatHas = (has: RepoHas): GitAsked =>
  gitThat(({ command: asked }) => {
    if (!asked.startsWith(AS_COMMITTED)) return null;
    const command = asked.slice(AS_COMMITTED.length);
    return fails(has, command) ? ended(128, "fatal: bad config line 1") : answerOf(has, command);
  });
