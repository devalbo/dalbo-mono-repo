import { type ShownWords, shownWords } from "dalbo-brands";
import { type BranchName, branchNameSchema, type FilePath, type PlanPath } from "dalbo-facts";
import {
  type Answer,
  type BranchAsked,
  type BranchAt,
  type BranchesAt,
  programWordSchema,
} from "dalbo-version-control";
import { allOf, answered, onward, readAs } from "#src/answering.ts";
import { headOf, type Runner, type Word } from "#src/runner.ts";

/** What git has of many branches at once (slice-059, Design 6): three commands for `main`, and two for each other branch started on, however many are asked. */

const MAIN: BranchName = branchNameSchema.parse("main");
/** By its name alone, whole though a tag has the same. */
const BY_NAME = programWordSchema.parse("--format=%(refname:lstrip=2)");
const FOR_EACH = programWordSchema.parse("for-each-ref");
const HEADS = programWordSchema.parse("refs/heads");
/** From the repo's top, whichever folder it's asked in. */
const LS_TREE = ["ls-tree", "-r", "--full-tree", "--name-only"].map((arg) =>
  programWordSchema.parse(arg),
);

/** What git printed, a line each. Not branded as branches: a repo can have some that dalbo's own names don't allow. */
type Lines = ReadonlySet<ShownWords>;

/** A branch others start on: the branches all of whose commits it has, and those of the plans asked for that it has. */
interface Line {
  readonly branches: Lines;
  readonly plans: Lines;
}

const has = (lines: Lines, name: BranchAsked["branch"] | BranchAsked["plan"]): boolean =>
  lines.has(shownWords(name));

/** Whether all of it is on the line, its plan too. */
const onLine = (line: Line | null, { branch, plan }: BranchAsked): boolean =>
  line !== null && has(line.branches, branch) && has(line.plans, plan);

/** Where a branch that's there is, by `main` and the one it started on; null for one of those that isn't there, which has nothing on it. */
const whereIs = (asked: BranchAsked, main: Line | null, startedOn: Line | null): BranchAt => {
  if (onLine(main, asked)) return "on-main";
  if (onLine(startedOn, asked)) return "on-started-on";
  const lines = [main, startedOn].filter((line) => line !== null);
  const allOnOne = lines.some(({ branches }) => has(branches, asked.branch));
  const planOnOne = lines.some(({ plans }) => has(plans, asked.plan));
  return allOnOne && !planOnOne ? "nothing-yet" : "own-work";
};

/** What git's asked in `cwd`: these three commands, and no other. */
interface Asks {
  readonly there: () => Promise<Answer<Lines>>;
  readonly on: (line: BranchName) => Promise<Answer<Lines>>;
  readonly plansOn: (line: BranchName, plans: readonly PlanPath[]) => Promise<Answer<Lines>>;
}
const asksIn = ({ git }: Runner, cwd: FilePath): Asks => {
  const lines = async (...args: readonly Word[]): Promise<Answer<Lines>> => {
    const printed = await git(cwd, ...args);
    return readAs(printed, (said) => new Set(said.split("\n").map((line) => shownWords(line))));
  };
  return {
    there: () => lines(FOR_EACH, BY_NAME, HEADS),
    on: (line) =>
      lines(FOR_EACH, programWordSchema.parse(`--merged=${headOf(line)}`), BY_NAME, HEADS),
    plansOn: (line, plans) => {
      const paths = plans.map((plan) => programWordSchema.parse(plan));
      return lines(...LS_TREE, headOf(line), programWordSchema.parse("--"), ...paths);
    },
  };
};

type LineOf = (line: BranchName, asked: readonly BranchAsked[]) => Promise<Answer<Line | null>>;
/** A line, asked of the plans of those `asked`; null where it isn't among the branches `there`, or nothing's asked of it. */
const lineIn = (asks: Asks, there: Lines): LineOf => {
  const lineOf: LineOf = async (line, asked) => {
    const plans = new Set(asked.map(({ plan }) => plan));
    if (plans.size === 0 || !has(there, line)) return answered(null);
    const [branches, held] = await Promise.all([asks.on(line), asks.plansOn(line, [...plans])]);
    return onward(branches, (its) =>
      readAs(held, (paths): Line => ({ branches: its, plans: paths })),
    );
  };
  return lineOf;
};

type LinesBy = ReadonlyMap<BranchName, Line | null>;
/** Each branch those `asked` started on, once. */
const linesStartedOn = async (
  lineOf: LineOf,
  asked: readonly BranchAsked[],
): Promise<Answer<LinesBy>> => {
  const ontos = [...new Set(asked.map(({ onto }) => onto))];
  const lines = await Promise.all(
    ontos.map((line) => {
      const its = asked.filter(({ onto }) => onto === line);
      return lineOf(line, its);
    }),
  );
  return readAs(
    allOf(lines),
    (each): LinesBy => new Map(ontos.map((onto, n) => [onto, each[n] ?? null])),
  );
};

export const branchesAt =
  (runner: Runner): BranchesAt =>
  async (cwd, asked) => {
    if (asked.length === 0) return answered([]);
    const asks = asksIn(runner, cwd);
    const there = await asks.there();
    if (there.is === "failed") return there;
    const found = asked.filter(({ branch }) => has(there.answer, branch));
    const lineOf = lineIn(asks, there.answer);
    const main = await lineOf(MAIN, found);
    if (main.is === "failed") return main;
    // `main` answers for all that's on it, and for all that started there.
    const left = found.filter((each) => each.onto !== MAIN && !onLine(main.answer, each));
    const startedOn = await linesStartedOn(lineOf, left);
    return readAs(startedOn, (lines) =>
      asked.map((each) =>
        has(there.answer, each.branch)
          ? whereIs(each, main.answer, lines.get(each.onto) ?? null)
          : "gone",
      ),
    );
  };
