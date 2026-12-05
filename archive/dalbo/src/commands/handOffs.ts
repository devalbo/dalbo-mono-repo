import type { ChangedFile, Context } from "../adapters/ports.ts";
import type { VERDICTS } from "../facts/coordSchema.ts";
import type { Stored } from "../facts/schema.ts";
import type { FactStore } from "../facts/store.ts";
import { areaOfPath, projectRootsOf, viewAreas } from "./areas.ts";
import { byId, newestFirst, ofRepo, type Signed, signAndWrite } from "./coord.ts";
import { type StoreArgs, withStore } from "./facts.ts";
import { MAIN } from "./merge/record.ts";
import { type CommandResult, failed, succeeded } from "./result.ts";

/**
 * Hand-offs as bfg-mono-repo defines them (design/016): a branch's exact head offered for review
 * and merge, with its check, the user's words, the tests searched and what the merge should know.
 * Its state is inferred from the facts that follow it; the head stays put until it lands.
 */

/** The check a hand-off carries when it changes only docs, and so has no run. */
export const DOCS_ONLY = "docs-only";

/** Whether two commits are the same, either given short. */
const same = (a: string, b: string): boolean => a.startsWith(b) || b.startsWith(a);

/** The newest `dalbo all` run in this repo that passed at `head`, if any. */
const passingRunAt = async (
  store: FactStore,
  repo: string,
  head: string,
): Promise<Stored<"runStarted"> | undefined> => {
  const passed = new Set(
    (await store.list("runEnded")).filter((end) => end.outcome === "passed").map((end) => end.run),
  );
  return ofRepo(await store.list("runStarted"), repo)
    .filter((run) => passed.has(run.id) && same(run.commit, head))
    .toSorted(newestFirst)[0];
};

/**
 * `dalbo handoff`: a branch handed off for review, at its head by its full hash (this folder's,
 * unless given). It needs a passing `dalbo all` run at that head, or `--docs-only`.
 */
export const handOff = (
  ctx: Context,
  from: string,
  args: StoreArgs,
  given: {
    readonly branch?: string;
    readonly head?: string;
    readonly risk?: string;
    readonly slice?: string;
    readonly note?: string;
    readonly docsOnly?: boolean;
    readonly words?: string;
    readonly tests?: string;
    readonly mergeNote?: string;
  },
): Promise<CommandResult<Signed>> =>
  signAndWrite(ctx, from, args, async ({ at, repo, store }) => {
    const branch = given.branch ?? (await ctx.git.currentBranch(from));
    if (branch === undefined) {
      return failed(
        "BRANCH_NOT_FOUND",
        "handoff: this folder has no branch out; name one with --branch",
      );
    }
    const head =
      given.head === undefined
        ? ((await ctx.git.resolve(from, "HEAD")) ?? (await ctx.git.head(from)))
        : ((await ctx.git.resolve(from, given.head)) ?? given.head);
    const run = given.docsOnly === true ? undefined : await passingRunAt(store, repo, head);
    if (given.docsOnly !== true && run === undefined) {
      return failed(
        "NOT_CHECKED",
        `handoff: no passing run at ${head.slice(0, 7)}; run pnpm check on that commit (committed), or hand off --docs-only`,
      );
    }
    return succeeded({
      type: "handOff",
      repo,
      branch,
      head,
      risk: given.risk,
      slice: given.slice ?? null,
      note: given.note ?? null,
      check: run?.id ?? DOCS_ONLY,
      words: given.words ?? null,
      tests: given.tests ?? null,
      mergeNote: given.mergeNote ?? null,
      at,
    });
  });

/** `dalbo review`: a verdict on a hand-off, on the commit reviewed (its head, unless given). */
export const review = (
  ctx: Context,
  from: string,
  args: StoreArgs,
  given: {
    readonly handOff?: string;
    readonly commit?: string;
    readonly verdict?: string;
    readonly note?: string;
  },
): Promise<CommandResult<Signed>> =>
  signAndWrite(ctx, from, args, async ({ at, store }) => {
    const found = byId(await store.list("handOff"), given.handOff ?? "", "hand-off");
    return found.success
      ? succeeded({
          type: "verdict",
          handOff: found.data.id,
          commit: given.commit ?? found.data.head,
          verdict: given.verdict,
          note: given.note ?? null,
          at,
        })
      : found;
  });

/**
 * Where a hand-off is now, as bfg's diagram draws it, inferred: superseded by a newer one on its
 * branch, landed, in a candidate, or reviewed (approved, changes requested, rejected); else handed
 * off and waiting.
 */
export type HandOffState =
  | "handed-off"
  | "approved"
  | "changes-requested"
  | "rejected"
  | "in-candidate"
  | "landed"
  | "superseded";

/** A hand-off now: its fields, its latest verdict, and where it is. */
export interface HandOffView {
  readonly id: string;
  readonly by: string | null;
  readonly branch: string;
  readonly head: string;
  readonly risk: Stored<"handOff">["risk"];
  readonly slice: string | null;
  readonly note: string | null;
  readonly check: string;
  readonly words: string | null;
  readonly tests: string | null;
  readonly mergeNote: string | null;
  readonly at: string;
  readonly verdict: (typeof VERDICTS)[number] | null;
  readonly reviewer: string | null;
  /** True when the latest verdict was on another commit than the one handed off. */
  readonly stale: boolean;
  readonly state: HandOffState;
}

/** The facts a hand-off's state is inferred from. */
export interface HandOffFacts {
  readonly handOff: readonly Stored<"handOff">[];
  readonly verdict: readonly Stored<"verdict">[];
  readonly mergeAttempt?: readonly Stored<"mergeAttempt">[];
  readonly mergeLanded?: readonly Stored<"mergeLanded">[];
}

/** Whether an attempt's tips (`branch@sha ...`) include this hand-off's branch at its head. */
const merges = (attempt: Stored<"mergeAttempt">, each: Stored<"handOff">): boolean =>
  (attempt.tips ?? "").split(" ").some((tip) => {
    const at = tip.lastIndexOf("@");
    return tip.slice(0, at) === each.branch && same(tip.slice(at + 1), each.head);
  });

/** Where a hand-off is, from what followed it. */
const stateOf = (
  each: Stored<"handOff">,
  facts: HandOffFacts,
  verdict: Stored<"verdict"> | undefined,
): HandOffState => {
  if (facts.handOff.some((other) => other.branch === each.branch && newestFirst(other, each) < 0)) {
    return "superseded";
  }
  const attempts = (facts.mergeAttempt ?? []).filter((attempt) => merges(attempt, each));
  const ids = new Set(attempts.map((attempt) => attempt.id));
  if (
    (facts.mergeLanded ?? []).some(
      (land) => land.outcome === "landed" && land.attempt !== null && ids.has(land.attempt),
    )
  ) {
    return "landed";
  }
  if (attempts.length > 0) {
    return "in-candidate";
  }
  return verdict?.verdict ?? "handed-off";
};

/** Every hand-off with its latest verdict and state, newest first; `open` keeps those not approved or rejected. */
export const viewHandOffs = (facts: HandOffFacts, open = false): readonly HandOffView[] =>
  facts.handOff
    .toSorted(newestFirst)
    .map((each): HandOffView => {
      const last = facts.verdict
        .filter((verdict) => verdict.handOff === each.id)
        .toSorted(newestFirst)[0];
      return {
        id: each.id,
        by: each.author,
        branch: each.branch,
        head: each.head,
        risk: each.risk,
        slice: each.slice,
        note: each.note,
        check: each.check,
        words: each.words,
        tests: each.tests,
        mergeNote: each.mergeNote,
        at: each.at,
        verdict: last?.verdict ?? null,
        reviewer: last?.author ?? null,
        stale: last !== undefined && last.commit !== each.head,
        state: stateOf(each, facts, last),
      };
    })
    .filter((view) => !open || view.verdict === null || view.verdict === "changes-requested");

/** This repo's hand-off facts, and what followed them. */
const handOffFactsIn = async (store: FactStore, repo: string): Promise<HandOffFacts> => ({
  handOff: ofRepo(await store.list("handOff"), repo),
  verdict: await store.list("verdict"),
  mergeAttempt: ofRepo(await store.list("mergeAttempt"), repo),
  mergeLanded: ofRepo(await store.list("mergeLanded"), repo),
});

/** `dalbo handoffs [--open]`: hand-offs, their verdicts and where each is. */
export const listHandOffs = async (
  ctx: Context,
  from: string,
  args: StoreArgs,
  open: boolean,
): Promise<CommandResult<readonly HandOffView[]>> => {
  const facts = await withStore(ctx, from, args, handOffFactsIn);
  return facts.success ? succeeded(viewHandOffs(facts.data, open)) : facts;
};

/** A hand-off in full: its view, what it changes against main, and whether its branch moved. */
export interface HandOffDetail extends HandOffView {
  readonly files: readonly ChangedFile[];
  /** The areas of code the changed files fall in (design/015); `(no area)` for those in none. */
  readonly areas: readonly string[];
  /** The branch's head now, when it isn't the head handed off: evidence it didn't stay put. */
  readonly movedTo: string | null;
}

/**
 * `dalbo handoff show <id>`: one hand-off in full. It reads git (the diff against main, the branch's
 * head now) and moon (where projects live), changing neither.
 */
export const showHandOff = async (
  ctx: Context,
  from: string,
  args: StoreArgs,
  id: string,
): Promise<CommandResult<HandOffDetail>> => {
  const facts = await withStore(ctx, from, args, async (store, repo) => ({
    ...(await handOffFactsIn(store, repo)),
    area: ofRepo(await store.list("area"), repo),
    profile: ofRepo(await store.list("profile"), repo),
  }));
  if (!facts.success) {
    return facts;
  }
  const found = byId(viewHandOffs(facts.data), id, "hand-off");
  if (!found.success) {
    return found;
  }
  const view = found.data;
  const files = await ctx.git.changedFiles(from, MAIN, view.head);
  const roots = await projectRootsOf(ctx, from);
  const areas = viewAreas(facts.data);
  const named = files.map((file) => areaOfPath(areas, roots, file.path) ?? "(no area)");
  const now = await ctx.git.resolve(from, view.branch);
  return succeeded({
    ...view,
    files,
    areas: [...new Set(named)].toSorted(),
    movedTo: now === undefined || same(now, view.head) ? null : now,
  });
};
