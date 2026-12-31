import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { z } from "zod";
import { type FilePath, type Commit, commitSchema, type fileTextSchema } from "dalbo-facts";
import type { PlanTitle } from "#src/commands/planning/planLines.ts";
import { type StartAsked, startSlice } from "#src/commands/sliceStart.ts";
import { type FakeOptions, path, workspaceFiles } from "./fakeContext.ts";
import type { FakeCode } from "./fakeCode.ts";
import { id, IN_REPO, WRITE, workspace } from "./sliceCommands.ts";
import { plainError } from "./plainError.ts";

/**
 * `slice start` on the fake, for its tests: the real plan template, a plan written from it, and a
 * `Code` whose branches are given. What git is asked to do is recorded (`startsAsked`), never done.
 */

export const TEMPLATE = readFileSync(
  join(import.meta.dirname, "../../../../docs/dalbo/plans/TEMPLATE.md"),
  "utf8",
);
export const PLAN = TEMPLATE.replace("<title>", "Plan the start of things");
export const MAIN_HEAD: Commit = commitSchema.parse("a".repeat(40));

/** What the fake is given of it as it is. */
type GivenOn = Pick<
  FakeOptions,
  "failAtFact" | "failTimes" | "failing" | "failingCommit" | "readOnly" | "store"
>;

/**
 * What a start's workspace is given: `failing` is the store that refuses at `failAtFact`, SQLite unless
 * said; `failTimes`, how many writes it refuses before it takes them again; `store`, `DALBO_STORE`.
 */
interface Setup extends GivenOn, Pick<FakeCode, "branches" | "starts"> {
  /** The plan's text, at /repo/plans/new.md. */
  readonly plan?: z.input<typeof fileTextSchema>;
  /** Other files in the working copy, by path. */
  readonly more?: NonNullable<FakeOptions["files"]>;
}

/** A workspace with the template, a plan at /repo/plans/new.md, and `main`. */
export const starting = ({
  plan = PLAN,
  branches = { main: MAIN_HEAD },
  starts = {},
  more = {},
  failAtFact,
  failingCommit,
  failing = "sqlite",
  failTimes,
  store,
  readOnly = [],
}: Setup) =>
  workspace({
    files: {
      ...workspaceFiles("dalbo-mono-repo"),
      "/repo/docs/dalbo/plans/TEMPLATE.md": TEMPLATE,
      "/repo/plans/new.md": plan,
      ...more,
    },
    code: { branches, starts },
    readOnly,
    ...(failAtFact === undefined ? {} : { failing, failAtFact }),
    ...(failTimes === undefined ? {} : { failTimes }),
    ...(failingCommit === undefined ? {} : { failingCommit }),
    ...(store === undefined ? {} : { store }),
  });

/** What a test may give a start: any field, a title taking the plan's place. */
type StartFields = Partial<Omit<StartAsked, "planFrom" | "title">> & {
  readonly planFrom?: FilePath | null;
  readonly title?: PlanTitle | null;
};

/** A start's words: a plan's file by default; a title, when given, in its place. */
export const start = ({ planFrom, title, ...rest }: StartFields): StartAsked => ({
  slice: id("slice-001"),
  short: null,
  onto: null,
  ...rest,
  ...(title === undefined || title === null
    ? { planFrom: planFrom ?? path("/repo/plans/new.md"), title: null }
    : { planFrom: null, title }),
});

/** The refusal's code and message, for a start dalbo refuses. */
export const refused = async (fake: ReturnType<typeof starting>, fields: StartFields) => {
  const result = await startSlice(fake.ctx, IN_REPO, WRITE, start(fields));
  return result.success ? null : plainError(result.error);
};
