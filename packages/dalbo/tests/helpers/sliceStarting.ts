import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { BranchStart } from "../../src/adapters/ports.ts";
import type { FilePath } from "../../src/facts/basics/paths.ts";
import type { PlanTitle } from "../../src/commands/planFile.ts";
import { type StartAsked, startSlice } from "../../src/commands/sliceStart.ts";
import { type Commit, commitSchema } from "../../src/facts/sliceSchema.ts";
import { path, workspaceFiles } from "./fakeContext.ts";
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

interface Setup {
  readonly plan?: string;
  readonly branches?: Readonly<Record<string, Commit>>;
  readonly starts?: Readonly<Record<string, BranchStart>>;
  /** Other files in the working copy, by path. */
  readonly more?: Readonly<Record<string, string>>;
  /** The fact of a write the failing store refuses, keeping none of it (the fake's `failAtFact`). */
  readonly failAtFact?: number;
  /** SQLite's COMMIT failing after the body, what it wrote undone (the fake's `failingCommit`). */
  readonly failingCommit?: true;
  /** How many writes it refuses, then takes them again; always unless said. */
  readonly failTimes?: number;
  /** The store that refuses at `failAtFact`: SQLite unless said. */
  readonly failing?: "sqlite" | "evolu";
  /** `DALBO_STORE`: parity unless said. */
  readonly store?: string;
  /** Folders whose files can't be written. */
  readonly readOnly?: readonly string[];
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
}: Setup = {}) =>
  workspace({
    files: {
      ...workspaceFiles(),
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
export const start = ({ planFrom, title, ...rest }: StartFields = {}): StartAsked => ({
  slice: id("slice-001"),
  short: null,
  onto: null,
  ...rest,
  ...(title === undefined || title === null
    ? { planFrom: planFrom ?? path("/repo/plans/new.md"), title: null }
    : { planFrom: null, title }),
});

/** The refusal's code and message, for a start dalbo refuses. */
export const refused = async (fake: ReturnType<typeof starting>, fields: StartFields = {}) => {
  const result = await startSlice(fake.ctx, IN_REPO, WRITE, start(fields));
  return result.success ? null : plainError(result.error);
};
