import type { Context } from "../adapters/ports.ts";
import type { Stored } from "../facts/schema.ts";
import { newestFirst } from "./coord.ts";

/** Where slots are looked at from: the machine, its live processes, and the time (ISO). */
export interface Here {
  readonly machine: string;
  readonly isAlive: (pid: number) => boolean;
  readonly now: string;
}

/** Here, now. */
export const hereOf = (ctx: Context): Here => ({
  machine: ctx.env.machine,
  isAlive: ctx.processes.isAlive,
  now: new Date(ctx.now()).toISOString(),
});

/** Live: its lease hasn't run out, and its process, if it names one here, is still going. */
const live = (
  entry: { readonly machine: string; readonly pid: number | null; readonly expires: string | null },
  here: Here,
): boolean =>
  (entry.expires === null || entry.expires > here.now) &&
  (entry.pid === null || entry.machine !== here.machine || here.isAlive(entry.pid));

export interface SlotFacts {
  readonly resource: readonly Stored<"resource">[];
  readonly claim: readonly Stored<"claim">[];
  readonly waiting: readonly Stored<"waiting">[];
  readonly release: readonly Stored<"release">[];
  readonly renewal: readonly Stored<"renewal">[];
}

/** Each claim with its lease as last renewed: the latest renewal's end, if it was renewed. */
const renewed = (facts: SlotFacts): Stored<"claim">[] => {
  const latest = new Map<string, Stored<"renewal">>();
  for (const renewal of facts.renewal.toSorted(newestFirst).toReversed()) {
    latest.set(renewal.claim, renewal);
  }
  return facts.claim.map((claim) => {
    const renewal = latest.get(claim.id);
    return renewal === undefined ? claim : { ...claim, expires: renewal.expires };
  });
};

/**
 * Categories of things to lock: a resource named `<category>:<thing>` is in `<category>`. A
 * category's definition (`dalbo slots set <category>: <n>`) is every one of its resources' unless a
 * resource has its own. These are the ones dalbo knows; any other prefix is a category too, once
 * it's used, and defined when it's worth it.
 */
export const CATEGORIES: Readonly<Record<string, string>> = {
  worktree:
    "a git worktree's folder: one job in it at a time (dalbo candidate holds its merge worktree's)",
  schema: "a database's schema and its migrations: one agent changing it at a time",
  port: "a network port: one server on it at a time",
};

/** The category a resource's name puts it in, if it has one: the text before its first colon. */
export const categoryOf = (name: string): string | null => {
  const colon = name.indexOf(":");
  return colon > 0 && colon < name.length - 1 ? name.slice(0, colon) : null;
};

/** The name that defines a whole category: the category and a colon. */
export const categoryName = (category: string): string => `${category}:`;

/** A category of resources: how many slots each has, and what it's for. */
export interface CategoryView {
  readonly category: string;
  readonly slots: number;
  readonly note: string | null;
  /** Defined with `dalbo slots set <category>: <n>`; else only known (CATEGORIES) or used. */
  readonly defined: boolean;
}

/** A resource now: its slots, the claims holding them, and who waits, first in line first. */
export interface ResourceView {
  readonly resource: string;
  /** Its category, from its name; null for a name with no prefix. */
  readonly category: string | null;
  readonly slots: number;
  readonly note: string | null;
  /**
   * Defined with `dalbo slots set`, itself or through its category; else only named by a claim,
   * and a lock until it's defined.
   */
  readonly defined: boolean;
  readonly held: readonly Stored<"claim">[];
  readonly waiters: readonly Stored<"waiting">[];
}

const oldestFirst = <R extends { readonly at: string; readonly id: string }>(a: R, b: R) =>
  newestFirst(b, a);

/** The latest definition of exactly this name, if any. */
const definitionOf = (
  resources: readonly Stored<"resource">[],
  name: string,
): Stored<"resource"> | undefined =>
  resources.filter((each) => each.resource === name).toSorted(newestFirst)[0];

/** What defines a resource: its own definition, else its category's, if either exists. */
export const governing = (
  resources: readonly Stored<"resource">[],
  name: string,
): Stored<"resource"> | undefined => {
  const category = categoryOf(name);
  return (
    definitionOf(resources, name) ??
    (category === null ? undefined : definitionOf(resources, categoryName(category)))
  );
};

/** Every category known, defined, or used by a resource's name, by name. */
export const viewCategories = (facts: SlotFacts): readonly CategoryView[] => {
  const used = [...facts.resource, ...facts.claim, ...facts.waiting].map((each) =>
    each.resource.endsWith(":") ? each.resource.slice(0, -1) : categoryOf(each.resource),
  );
  const names = new Set([...Object.keys(CATEGORIES), ...used.filter((each) => each !== null)]);
  return [...names].toSorted().map((category) => {
    const defined = definitionOf(facts.resource, categoryName(category));
    return {
      category,
      slots: defined?.slots ?? 1,
      note: defined?.note ?? CATEGORIES[category] ?? null,
      defined: defined !== undefined,
    };
  });
};

/**
 * Every resource the facts name, by name (a category's own definition isn't one); each defined by
 * itself, else by its category, else a lock (one slot).
 */
export const viewResources = (facts: SlotFacts, here: Here): readonly ResourceView[] => {
  const released = new Set(facts.release.map((release) => release.claim));
  const served = new Set(facts.claim.map((claim) => claim.waited));
  const claims = renewed(facts);
  const names = new Set(
    [
      ...facts.resource.map((each) => each.resource),
      ...facts.claim.map((each) => each.resource),
      ...facts.waiting.map((each) => each.resource),
    ].filter((name) => !name.endsWith(":")),
  );
  return [...names].toSorted().map((name) => {
    const category = categoryOf(name);
    const defined = governing(facts.resource, name);
    return {
      resource: name,
      category,
      slots: defined?.slots ?? 1,
      note: defined?.note ?? null,
      defined: defined !== undefined,
      held: claims
        .filter((claim) => claim.resource === name && !released.has(claim.id) && live(claim, here))
        .toSorted(oldestFirst),
      waiters: facts.waiting
        .filter(
          (wait) =>
            wait.resource === name &&
            !served.has(wait.id) &&
            !released.has(wait.id) &&
            live(wait, here),
        )
        .toSorted(oldestFirst),
    };
  });
};

/** True when a slot is free for this claimant: more free slots than waiters in line before it. */
export const mayClaim = (view: ResourceView | undefined, mine: string | null): boolean => {
  if (view === undefined) {
    return true;
  }
  const place = view.waiters.findIndex((wait) => wait.id === mine);
  const ahead = place === -1 ? view.waiters.length : place;
  return view.slots - view.held.length > ahead;
};
