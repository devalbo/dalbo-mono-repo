import {
  branchNameSchema,
  type DalboFacts,
  type FactOf,
  purposeSchema,
  type FilePath,
  filePathSchema,
  fileTextSchema,
  type SliceId,
} from "dalbo-facts";
import type { ShownWords } from "dalbo-brands";
import { gitAsked, gitBranchesBy } from "#src/adapters/git/git.ts";
import { printSteps } from "#src/commands/starting/printSteps.ts";
import { type Context, toolArgSchema, toolSchema } from "#src/adapters/ports.ts";
import { usageSchema } from "#src/cli/words.ts";
import type { CommandResult } from "#src/commands/result.ts";
import { defineSlice } from "#src/commands/sliceAdd.ts";
import { type PurposeStartAsked, startPurpose } from "#src/commands/slicePurpose.ts";
import { updateSlice } from "#src/commands/sliceSet.ts";
import { type StartAsked, type Started, startSlice } from "#src/commands/sliceStart.ts";
import { planPreparing, purposePreparing } from "#src/commands/starting/prepared.ts";
import { startIn } from "#src/commands/starting/startIn.ts";
import { splitWords, commandLineSchema } from "#src/recording/typed.ts";
import { path, workspaceFiles } from "#tests/helpers/fakeContext.ts";
import type { Word } from "./repo.ts";
import { startGit } from "./startGit.ts";
import { asked, id, IN_REPO, set, workspace, WRITE } from "#tests/helpers/sliceCommands.ts";
import { plainError } from "#tests/helpers/plainError.ts";
import { PLAN, start, TEMPLATE } from "#tests/helpers/sliceStarting.ts";
import { startInSchema } from "dalbo-version-control";

/** A slice started both ways, by hand and by `--in`, each in a repo of its own that's the same (slice-044, Validation). */

export const FOLDER = path("/w/dalbo-044");
export const PLAN_PATH = path("docs/dalbo/plans/slice-001-plan-the-start.md");
export const BRANCH = branchNameSchema.parse("slice-001-plan-the-start");
export const MARK = toolArgSchema.parse("dalbo slice start slice-001");
export const INSTALL = startInSchema.shape.install.parse({
  program: "pnpm",
  words: ["install", "--offline", "--frozen-lockfile"],
  given: { CI: "true" },
});
const INTO = { folder: FOLDER, install: INSTALL };
const USAGE = usageSchema.parse("usage");

/** The repo's files at its first commit, by their names in it. */
const FIRST = new Map(
  Object.entries({
    ...workspaceFiles("dalbo-mono-repo"),
    "/repo/docs/dalbo/plans/TEMPLATE.md": TEMPLATE,
  }).map(([at, text]) => [
    filePathSchema.parse(at.slice("/repo/".length)),
    fileTextSchema.parse(text),
  ]),
);

/** A repo with its main checkout at /repo, a plan drafted outside it, and slice-001 added. */
export const world = async (more: NonNullable<Parameters<typeof workspace>[0]>) => {
  const { files = {}, ...options } = more;
  const fake = workspace({
    clock: Array.from({ length: 900 }, (_, tick) => Date.UTC(2026, 11, 24, 12, 0, tick)),
    files: {
      ...Object.fromEntries([...FIRST].map(([name, text]) => [`/repo/${name}`, text])),
      "/drafts/new.md": PLAN,
      ...files,
    },
    ...options,
  });
  const git = startGit(fake.files, path("/repo"), FIRST);
  const { processes } = git;
  const branches = gitBranchesBy(processes, printSteps(fake.ctx.print, fake.ctx.paint));
  const ctx: Context = { ...fake.ctx, processes, ...gitAsked(processes), branches };
  await defineSlice(ctx, IN_REPO, WRITE, asked({}));
  return { ...fake, ctx, git };
};
export type World = Awaited<ReturnType<typeof world>>;

export const START = start({ planFrom: path("/drafts/new.md") });
const installing = { program: "pnpm", args: ["install", "--offline", "--frozen-lockfile"] };

export const purposeAsked = (slice: SliceId): PurposeStartAsked => ({
  slice,
  purpose: "verification",
  onto: null,
  planFrom: null,
  title: null,
  short: null,
});

/** What a start by `--in` came to: how far it got, or its refusal's code. */
export const codeOf = (result: Awaited<ReturnType<typeof byIn>>) =>
  result.success ? result.data.is : result.error.code;

/** Its refusal, in words; null, it wasn't refused. */
export const refusal = (result: Awaited<ReturnType<typeof byIn>>) =>
  result.success ? null : plainError(result.error);

/** A folder gone from the disk, git not told. */
export const goneFrom = ({ files }: World, folder: typeof FOLDER): void => {
  for (const file of files.keys()) if (file.startsWith(`${folder}/`)) files.delete(file);
};

/** By `--in`: one call. */
export const byIn = (
  at: World,
  given: StartAsked,
  { folder = FOLDER, install = INSTALL }: Partial<typeof INTO>,
) =>
  startIn(
    at.ctx,
    IN_REPO,
    WRITE,
    { slice: given.slice, folder, install, usage: USAGE },
    planPreparing(at.ctx, IN_REPO, given),
  );

export const purposeIn = (at: World, slice: SliceId, folder: typeof FOLDER, args: typeof WRITE) =>
  startIn(
    at.ctx,
    IN_REPO,
    args,
    { slice, folder, install: INSTALL, usage: USAGE },
    purposePreparing(at.ctx, purposeAsked(slice)),
  );

/** The git lines printed since `from`, as the words a shell makes of each. */
const linesOf = (printed: readonly ShownWords[]) =>
  printed
    .flatMap((words) => words.split("\n"))
    .filter((line) => line.startsWith("  git "))
    .map((line) => splitWords(commandLineSchema.parse(line.trim())) ?? []);

/** What a person does round a start: the folder and the install, dalbo's start, each line it prints, then `building`. */
const around = async (
  { ctx, printed }: World,
  slice: SliceId,
  onto: Word,
  starting: () => Promise<CommandResult<Started>>,
) => {
  const run = (tool: Word, args: readonly Word[], cwd: typeof FOLDER) =>
    ctx.processes.run(
      toolSchema.parse(tool),
      args.map((word) => toolArgSchema.parse(word)),
      cwd,
    );
  await run("git", ["worktree", "add", "--detach", FOLDER, onto], path("/repo"));
  await run(installing.program, installing.args, FOLDER);
  const before = printed.length;
  const started = await starting();
  if (!started.success) return started;
  for (const [program, ...words] of linesOf(printed.slice(before)))
    await run(program ?? "", words, FOLDER);
  return updateSlice(ctx, FOLDER, WRITE, set({ slice, state: "building" }));
};

export const BRANCH_MAIN = branchNameSchema.parse("main");

export const byHand = (at: World, given: StartAsked, onto: typeof BRANCH_MAIN) =>
  around(at, given.slice, `refs/heads/${onto}`, () => startSlice(at.ctx, FOLDER, WRITE, given));

export const purposeByHand = (at: World, slice: SliceId, onto: typeof BRANCH) =>
  around(at, slice, `refs/heads/${onto}`, () =>
    startPurpose(at.ctx, FOLDER, WRITE, purposeAsked(slice)),
  );

/** A start's own rows of a kind, without what's each run's own: its time. */
const rowsOf = ({ rows }: World, type: "sliceStartedOnBranch" | "sliceStateSet") =>
  [...rows.sqlite.values()]
    .map(({ fact }): FactOf<DalboFacts> => fact)
    .filter((fact) => fact.type === type)
    .toSorted((a, b) => a.atTime.localeCompare(b.atTime))
    .map(({ atTime: _at, ...fact }) => fact);

/** What a start leaves, to be compared: git's steps, the rows, the folder's files, and the branches with their commits. */
export const endOf = (at: World) => ({
  steps: at.git.ran
    .map((words) => words.join(" "))
    .filter((line) => /^git (?:switch|add|commit) /u.test(line)),
  started: rowsOf(at, "sliceStartedOnBranch"),
  states: rowsOf(at, "sliceStateSet"),
  files: [...at.files]
    .filter(([file]) => file.startsWith(`${FOLDER}/`))
    .toSorted(([a], [b]) => a.localeCompare(b)),
  branches: [...at.git.branches],
  folders: [...at.git.checkouts.values()],
});

/** Everything there is, to see that a refusal changed nothing: but the programs run, which only looked. */
export const allOf = (at: World) => ({
  files: [...at.files],
  branches: [...at.git.branches],
  folders: [...at.git.checkouts.values()],
  rows: [...at.rows.sqlite.keys()],
});

export const PART = id("slice-001.verification");

/** slice-001 started by `--in`, and a part of it added, not started. */
export const withPart = async (): Promise<World> => {
  const at = await world({});
  await byIn(at, START, {});
  const purpose = purposeSchema.parse("verification");
  await defineSlice(at.ctx, IN_REPO, WRITE, asked({ parent: id("slice-001"), purpose }));
  return at;
};

/** A checkout of the repo at `folder`, made as somebody would. */
export const checkedOut = (at: World, folder: FilePath, ...lock: readonly Word[]) =>
  at.git.processes.run(
    toolSchema.parse("git"),
    ["worktree", "add", ...lock, "--detach", folder, "refs/heads/main"].map((word) =>
      toolArgSchema.parse(word),
    ),
    path("/repo"),
  );
