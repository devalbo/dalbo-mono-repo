import type { ProjectRoots } from "../commands/areas.ts";
import type { StoreWhere } from "../facts/storeWhere.ts";
import type { GitNow } from "../commands/beliefEvidence.ts";
import type { Stored } from "../facts/schema.ts";
import type { FactStore } from "../facts/store.ts";
import { ofRepo } from "../commands/coord.ts";

/** The facts the reports are built from. */
export interface ReportFacts {
  readonly runStarted: readonly Stored<"runStarted">[];
  readonly runEnded: readonly Stored<"runEnded">[];
  readonly taskRun: readonly Stored<"taskRun">[];
  readonly taskCount: readonly Stored<"taskCount">[];
  readonly smell: readonly Stored<"smell">[];
  readonly slice: readonly Stored<"slice">[];
  readonly sliceUpdate: readonly Stored<"sliceUpdate">[];
  readonly sliceLink: readonly Stored<"sliceLink">[];
  readonly roadmapPlaced: readonly Stored<"roadmapPlaced">[];
  readonly agentState: readonly Stored<"agentState">[];
  readonly role: readonly Stored<"role">[];
  readonly profile: readonly Stored<"profile">[];
  readonly area: readonly Stored<"area">[];
  readonly handOff: readonly Stored<"handOff">[];
  readonly verdict: readonly Stored<"verdict">[];
  readonly message: readonly Stored<"message">[];
  readonly ack: readonly Stored<"ack">[];
  readonly belief: readonly Stored<"belief">[];
  readonly resource: readonly Stored<"resource">[];
  readonly claim: readonly Stored<"claim">[];
  readonly waiting: readonly Stored<"waiting">[];
  readonly release: readonly Stored<"release">[];
  readonly renewal: readonly Stored<"renewal">[];
  readonly mergeAttempt: readonly Stored<"mergeAttempt">[];
  readonly mergeStage: readonly Stored<"mergeStage">[];
  readonly mergeEnded: readonly Stored<"mergeEnded">[];
  readonly mergeLanded: readonly Stored<"mergeLanded">[];
}

/**
 * Every fact a report reads, from one store: about one repo, or every repo (`null`). Facts that
 * hang off another (a run's end, a task's counts, a verdict) follow theirs; messages, roles and
 * slots belong to no repo.
 */
export const reportFactsIn = async (
  store: FactStore,
  repo: string | null,
): Promise<ReportFacts> => ({
  runStarted: ofRepo(await store.list("runStarted"), repo),
  runEnded: await store.list("runEnded"),
  taskRun: ofRepo(await store.list("taskRun"), repo),
  taskCount: await store.list("taskCount"),
  smell: await store.list("smell"),
  slice: ofRepo(await store.list("slice"), repo),
  sliceUpdate: ofRepo(await store.list("sliceUpdate"), repo),
  sliceLink: ofRepo(await store.list("sliceLink"), repo),
  roadmapPlaced: ofRepo(await store.list("roadmapPlaced"), repo),
  agentState: ofRepo(await store.list("agentState"), repo),
  role: await store.list("role"),
  profile: ofRepo(await store.list("profile"), repo),
  area: ofRepo(await store.list("area"), repo),
  handOff: ofRepo(await store.list("handOff"), repo),
  verdict: await store.list("verdict"),
  message: await store.list("message"),
  ack: await store.list("ack"),
  belief: ofRepo(await store.list("belief"), repo),
  resource: await store.list("resource"),
  claim: await store.list("claim"),
  waiting: await store.list("waiting"),
  release: await store.list("release"),
  renewal: await store.list("renewal"),
  mergeAttempt: ofRepo(await store.list("mergeAttempt"), repo),
  mergeStage: await store.list("mergeStage"),
  mergeEnded: await store.list("mergeEnded"),
  mergeLanded: ofRepo(await store.list("mergeLanded"), repo),
});

/** Where and when a report is built: the machine, its live processes, and the clock (ms). */
export interface ReportHere {
  readonly machine: string;
  readonly isAlive: (pid: number) => boolean;
  readonly now: number;
  /** The branches' heads and files' last commits the beliefs name, read from git. */
  readonly git: GitNow;
  /** Each moon project's folder, for the areas report; empty for the others. */
  readonly roots: ProjectRoots;
  /** The store the facts were read from, which the status report names. */
  readonly store: StoreWhere;
}

/** True when `at` is in the window: no window, or at or after its start. */
export const inWindow = (at: string, since: number | null): boolean =>
  since === null || Date.parse(at) >= since;

/** Milliseconds from one time to another, never below zero. */
export const between = (from: string, to: string | number): number =>
  Math.max(0, (typeof to === "number" ? to : Date.parse(to)) - Date.parse(from));
