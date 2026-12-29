import { counted, defaultBranded, type Inferred, type ShownWords, shownWords } from "dalbo-brands";
import {
  CHECK_PURPOSE_VARIABLE,
  CHECK_RUN_VARIABLE,
  type Checked,
  checkRunSchema,
  type CheckRunStarting,
  checkRunStartingSchema,
  type SharedDalboFolder,
  type TidiedSuite,
} from "dalbo-shared-dalbo-folder";
import type { FilePath } from "dalbo-facts";
import {
  type ChangedAsked,
  type OnBranch,
  VersionControlFailedError,
  type WorkingFolder,
} from "dalbo-version-control";
import { z } from "zod";
import { CACHED } from "#src/daily/checkList.contract.ts";

/**
 * The command that starts a run's suites (slice-031h2, Design 1): `check`, `check:all`, `quick`, `daily` and `stress` each go through
 * it. It gives the run its row, with who, what for, and what's checked, as version control says; passes its id on in the environment; and
 * says which of its suites were ended as abandoned, so that isn't read as a failed test.
 */

export const runWordSchema = defaultBranded("RunWord", z.string()).schema();
export type RunWord = Inferred<typeof runWordSchema>;
const exitSchema = checkRunSchema.shape.exitCode.unwrap();
export type RunExit = Inferred<typeof exitSchema>;

export const CHECK_RUN_USAGE = shownWords(
  "usage: node packages/vitest-preset/bin/checkRun.ts <name> -- <command> [<word>…]",
);
const NOT_STARTED = exitSchema.parse(2);
const EVERYWHERE: ChangedAsked = { within: [], but: [], ignoredToo: false };
const { branch, commit, folder, uncommitted } = checkRunSchema.shape;

/** A suite of the run's that somebody else ended, as much of it as is said. */
export interface Abandoned {
  readonly suite: Pick<TidiedSuite["suite"], "package" | "tests" | "done">;
}

export interface CheckRunNeeds {
  readonly env: Readonly<NodeJS.ProcessEnv>;
  /** The repo's name for itself, from its own `check-workers.json`. */
  readonly workspace: () => CheckRunStarting["workspace"];
  /** The folder it's run in, and what version control says of it. It's only read, with no lock taken. */
  readonly cwd: FilePath;
  readonly folder: Pick<WorkingFolder, "top" | "at" | "onBranch" | "changed">;
  readonly shared: (checked: Checked) => Pick<SharedDalboFolder, "checkRunStarting"> & {
    readonly checkRunEnding: (exit: RunExit) => readonly Abandoned[];
  };
  /** The command, run to its end with `env`. */
  readonly run: (
    command: readonly [RunWord, ...(readonly RunWord[])],
    env: Readonly<NodeJS.ProcessEnv>,
  ) => Promise<RunExit>;
  readonly say: (line: ShownWords) => void;
}

/** What version control said, or null where it couldn't. */
const saidOr = async <Said>(asked: Promise<Said>): Promise<Said | null> => {
  try {
    return await asked;
  } catch (error) {
    if (error instanceof VersionControlFailedError) return null;
    throw error;
  }
};

/** The branch's name, as it's kept; null on no branch, or on one whose name can only be shown. */
const branchOf = (on: OnBranch | null) => (on?.is === "named" ? branch.parse(on.branch) : null);

/** What's checked, where it's in a repo. What can't be told of it is null, as its commit is where there's none yet. */
const checkedIn = async ({
  cwd,
  folder: asks,
}: Pick<CheckRunNeeds, "cwd" | "folder">): Promise<Checked | null> => {
  const top = await saidOr(asks.top(cwd));
  if (top === null) return null;
  const [on, at, changed] = await Promise.all([
    saidOr(asks.onBranch(cwd)),
    saidOr(asks.at(cwd)),
    saidOr(asks.changed(cwd, EVERYWHERE)),
  ]);
  return {
    folder: folder.parse(top),
    branch: branchOf(on),
    commit: commit.nullable().parse(at),
    uncommitted: changed === null ? null : uncommitted.parse(changed.length === 0 ? 0 : 1),
  };
};

const abandonedLine = ({ suite }: Abandoned) =>
  shownWords(
    `check-run: ${suite.package}:${suite.tests} was ended as abandoned, after ${suite.done} of its parts: not a failed test. Run it again`,
  );

const ALL = runWordSchema.parse("check:all");
const FROM_CACHE = runWordSchema.parse(CACHED);
const ALL_FROM_CACHE = runWordSchema.parse("check:all:cached");
/** What the row calls a run: a `check:all` that takes what passed from the cache isn't a whole check, and would pass for one (slice-047a). */
const keptAs = (name: RunWord, typed: readonly RunWord[]) =>
  name === ALL && typed.includes(FROM_CACHE) ? ALL_FROM_CACHE : name;

const commandSchema = z.tuple([runWordSchema], runWordSchema);
const givenSchema = z.tuple([runWordSchema, z.literal("--"), runWordSchema], runWordSchema);

/** What a run has to have before it starts, or why it can't. */
type Ready =
  | { readonly is: "ready"; readonly starting: CheckRunStarting; readonly checked: Checked }
  | { readonly is: "refused"; readonly why: ShownWords };
const readied = async (
  name: RunWord,
  rest: readonly RunWord[],
  needs: CheckRunNeeds,
): Promise<Ready> => {
  const starting = checkRunStartingSchema.safeParse({
    command: keptAs(name, rest),
    purpose: needs.env[CHECK_PURPOSE_VARIABLE] ?? null,
    workspace: needs.workspace(),
  });
  if (!starting.success) {
    const why = `check-run: the run's name, or what ${CHECK_PURPOSE_VARIABLE} says it's for, can't be kept: ${z.prettifyError(starting.error)}`;
    return { is: "refused", why: shownWords(why) };
  }
  const checked = await checkedIn(needs);
  return checked === null
    ? { is: "refused", why: shownWords("check-run: it can't be told which repo this is") }
    : { is: "ready", starting: starting.data, checked };
};

const notStarted = (why: ShownWords, { say }: Pick<CheckRunNeeds, "say">): RunExit => {
  say(why);
  return NOT_STARTED;
};

export const checkRun = async (
  given: Readonly<NodeJS.Process["argv"]>,
  needs: CheckRunNeeds,
): Promise<RunExit> => {
  const read = givenSchema.safeParse(given);
  if (!read.success) return notStarted(CHECK_RUN_USAGE, needs);
  const [name, , ...rest] = read.data;
  const command = commandSchema.parse(rest);
  // Started inside a run, as a `check` by the daily: its suites are that run's.
  if (needs.env[CHECK_RUN_VARIABLE] !== undefined) return needs.run(command, needs.env);
  const ready = await readied(name, rest, needs);
  if (ready.is === "refused") return notStarted(ready.why, needs);
  const shared = needs.shared(ready.checked);
  const id = shared.checkRunStarting(ready.starting);
  const exit = await needs.run(command, { ...needs.env, [CHECK_RUN_VARIABLE]: id });
  for (const suite of shared.checkRunEnding(exit)) needs.say(abandonedLine(suite));
  return exit;
};

/** What a program that ended by a signal has: 128 and the signal's number, as a shell says it. */
const BY_SIGNAL = 128;
const endedSchema = z.union([
  z.strictObject({ code: exitSchema, signal: z.null() }).transform(({ code }) => code),
  z
    .strictObject({ code: z.null(), signal: counted("a signal's number", z.int().positive()) })
    .transform(({ signal }) => exitSchema.parse(BY_SIGNAL + signal)),
]);
export const exitOf = (ended: z.input<typeof endedSchema>): RunExit => endedSchema.parse(ended);
