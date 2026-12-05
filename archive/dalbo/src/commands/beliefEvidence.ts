import type { Context } from "../adapters/ports.ts";
import { type CommandResult, failed, succeeded } from "./result.ts";
import type { Stored } from "../facts/schema.ts";

/**
 * What has happened since a belief was stated (design/014): evidence for a person or an agent to
 * weigh, never a verdict. dalbo reads its own facts, and git without changing it; it doesn't
 * re-run anyone's check.
 */

/** A dependency, split: its kind, what it names, and the commit it was pinned to (branch, path). */
export interface Dependency {
  readonly kind: "branch" | "path" | "slot" | "belief";
  readonly name: string;
  readonly pin: string | null;
}

const KINDS = ["branch", "path", "slot", "belief"] as const;

/** `branch:x@abc`, `slot:port:4321` and the like, read; null for one that isn't a dependency. */
export const dependencyOf = (text: string): Dependency | null => {
  const colon = text.indexOf(":");
  const kind = KINDS.find((each) => each === text.slice(0, colon));
  const rest = text.slice(colon + 1);
  if (kind === undefined || rest === "") {
    return null;
  }
  if (kind === "slot" || kind === "belief") {
    return { kind, name: rest, pin: null };
  }
  const at = rest.lastIndexOf("@");
  return at === -1
    ? { kind, name: rest, pin: null }
    : { kind, name: rest.slice(0, at), pin: rest.slice(at + 1) };
};

/** A dependency as kept: slots and beliefs as named, branches and files pinned to their commit now. */
const pinOf = async (ctx: Context, cwd: string, text: string): Promise<CommandResult<string>> => {
  const dependency = dependencyOf(text);
  if (dependency === null) {
    return failed(
      "BELIEF_INVALID",
      `--depends ${text}: name a branch:<name>, path:<file>, slot:<resource> or belief:<key>`,
    );
  }
  if (dependency.kind === "slot" || dependency.kind === "belief") {
    return succeeded(text);
  }
  const now =
    dependency.kind === "branch"
      ? await ctx.git.resolve(cwd, dependency.name)
      : await ctx.git.lastCommitOf(cwd, dependency.name);
  return now === undefined
    ? failed("BELIEF_INVALID", `--depends ${text}: git knows no ${dependency.kind} by that name`)
    : succeeded(`${dependency.kind}:${dependency.name}@${now.slice(0, 12)}`);
};

/**
 * Each dependency, read and pinned, space-separated; null for none. Refused if one isn't a
 * dependency, or names a branch or file git doesn't know.
 */
export const pinned = async (
  ctx: Context,
  cwd: string,
  depends: readonly string[],
): Promise<CommandResult<string | null>> => {
  const pins: string[] = [];
  for (const text of depends) {
    const pin = await pinOf(ctx, cwd, text);
    if (!pin.success) {
      return pin;
    }
    pins.push(pin.data);
  }
  return succeeded(pins.length === 0 ? null : pins.join(" "));
};

/** What git says now, read for the dependencies that name a branch or a file. */
export interface GitNow {
  readonly branches: ReadonlyMap<string, string | undefined>;
  readonly paths: ReadonlyMap<string, string | undefined>;
}

/** No branch or file read: for a store with no beliefs that name one. */
export const NO_GIT: GitNow = { branches: new Map(), paths: new Map() };

/** Reads, without changing anything, each branch's head and each file's last commit the beliefs name. */
export const gitNowOf = async (
  ctx: Context,
  cwd: string,
  beliefs: readonly { readonly depends: string | null }[],
): Promise<GitNow> => {
  const named = beliefs
    .flatMap((belief) => (belief.depends ?? "").split(" "))
    .map((text) => dependencyOf(text))
    .filter((each) => each !== null);
  const read = async (
    kind: "branch" | "path",
    get: (name: string) => Promise<string | undefined>,
  ) =>
    new Map(
      await Promise.all(
        [...new Set(named.filter((each) => each.kind === kind).map((each) => each.name))].map(
          async (name) => [name, await get(name)] as const,
        ),
      ),
    );
  return {
    branches: await read("branch", (name) => ctx.git.resolve(cwd, name)),
    paths: await read("path", (name) => ctx.git.lastCommitOf(cwd, name)),
  };
};

/** The facts evidence is read from: this repo's, plus the slot facts, which name no repo. */
export interface EvidenceFacts {
  readonly runStarted: readonly Stored<"runStarted">[];
  readonly runEnded: readonly Stored<"runEnded">[];
  readonly mergeLanded: readonly Stored<"mergeLanded">[];
  readonly handOff: readonly Stored<"handOff">[];
  readonly agentState: readonly Stored<"agentState">[];
  readonly claim: readonly Stored<"claim">[];
  readonly release: readonly Stored<"release">[];
  readonly belief: readonly Stored<"belief">[];
}

/** What has happened since a belief was stated. */
export interface Evidence {
  /** Its dependencies that moved, first: the strongest sign it may no longer hold. */
  readonly moved: readonly string[];
  /** The same clanker's other beliefs in its section, set or dropped since. */
  readonly related: readonly string[];
  /** `dalbo all` runs begun since, and how the latest ended (or that it hasn't). */
  readonly runs: number;
  readonly lastRun: string | null;
  readonly merges: number;
  readonly handOffs: number;
  readonly agentChanges: number;
}

/** The belief stated, as evidence needs it. */
export interface Stated {
  /** The clanker that holds it: `belief:<key>` and related beliefs are its own. */
  readonly author: string | null;
  readonly key: string;
  readonly section: string | null;
  readonly depends: string | null;
  readonly at: string;
}

const short = (commit: string): string => commit.slice(0, 7);

/** Whether a commit read now is another than the one pinned (either may be shortened). */
const differs = (pin: string, now: string): boolean => !now.startsWith(pin) && !pin.startsWith(now);

/** What a pinned branch or file shows now, if it moved or went. */
const pinnedMoved = (
  dependency: Dependency,
  now: ReadonlyMap<string, string | undefined>,
): string | null => {
  const current = now.get(dependency.name);
  const label = `${dependency.kind}:${dependency.name}`;
  if (current === undefined) {
    return `${label} is gone`;
  }
  return dependency.pin !== null && differs(dependency.pin, current)
    ? `${label} moved ${short(dependency.pin)} → ${short(current)}`
    : null;
};

/** The latest event on a slot since `at`: a claim made or given back. */
const slotMoved = (resource: string, facts: EvidenceFacts, at: string): string | null => {
  const claims = facts.claim.filter((claim) => claim.resource === resource);
  const ids = new Set(claims.map((claim) => claim.id));
  const events = [
    ...claims.map((claim) => ({ at: claim.at, what: `claimed by ${claim.holder}` })),
    ...facts.release
      .filter((release) => ids.has(release.claim))
      .map((release) => ({ at: release.at, what: `released by ${release.by}` })),
  ]
    .filter((event) => event.at > at)
    .toSorted((a, b) => a.at.localeCompare(b.at));
  const last = events.at(-1);
  return last === undefined ? null : `slot:${resource} ${last.what} at ${last.at}`;
};

/** The latest write of a belief by key since `at`: set again, or dropped. */
/**
 * The latest write since `at` of a belief it rests on: `belief:<key>` is the same clanker's,
 * `belief:<clanker>/<key>` another clanker's. Set again, or dropped.
 */
const beliefMoved = (name: string, stated: Stated, facts: EvidenceFacts): string | null => {
  const slash = name.indexOf("/");
  const owner = slash === -1 ? stated.author : name.slice(0, slash);
  const key = name.slice(slash + 1);
  const last = facts.belief
    .filter((belief) => belief.key === key && belief.author === owner && belief.at > stated.at)
    .toSorted((a, b) => a.at.localeCompare(b.at))
    .at(-1);
  return last === undefined
    ? null
    : `belief:${name} ${last.statement === null ? "dropped" : "set"} at ${last.at}`;
};

/** Each dependency that moved since the belief was stated, in the order it names them. */
const movedOf = (stated: Stated, facts: EvidenceFacts, git: GitNow): string[] =>
  (stated.depends ?? "")
    .split(" ")
    .map((text) => dependencyOf(text))
    .filter((each) => each !== null)
    .map((dependency) => {
      if (dependency.kind === "branch") {
        return pinnedMoved(dependency, git.branches);
      }
      if (dependency.kind === "path") {
        return pinnedMoved(dependency, git.paths);
      }
      return dependency.kind === "slot"
        ? slotMoved(dependency.name, facts, stated.at)
        : beliefMoved(dependency.name, stated, facts);
    })
    .filter((each) => each !== null);

/** What has happened since `stated`: what moved, what changed near it, and the repo's activity. */
export const evidenceOf = (stated: Stated, facts: EvidenceFacts, git: GitNow): Evidence => {
  const after = <R extends { readonly at: string }>(rows: readonly R[]) =>
    rows.filter((row) => row.at > stated.at);
  const runs = after(facts.runStarted).toSorted((a, b) => a.at.localeCompare(b.at));
  const latest = runs.at(-1);
  const ended =
    latest === undefined ? undefined : facts.runEnded.find((end) => end.run === latest.id);
  return {
    moved: movedOf(stated, facts, git),
    related: after(facts.belief)
      .filter(
        (belief) =>
          belief.author === stated.author &&
          belief.key !== stated.key &&
          belief.section === stated.section,
      )
      .toSorted((a, b) => a.at.localeCompare(b.at))
      .map(
        (belief) =>
          `${belief.key} ${belief.statement === null ? "dropped" : "set"} at ${belief.at}`,
      ),
    runs: runs.length,
    lastRun: latest === undefined ? null : (ended?.outcome ?? "unfinished"),
    merges: after(facts.mergeLanded).filter((land) => land.outcome === "landed").length,
    handOffs: after(facts.handOff).length,
    agentChanges: after(facts.agentState).length,
  };
};
