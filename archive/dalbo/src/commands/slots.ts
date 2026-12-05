import type { Context } from "../adapters/ports.ts";
import type { Fact, Stored } from "../facts/schema.ts";
import { type FactStore, factId } from "../facts/store.ts";
import { byId } from "./coord.ts";
import { hereOf, mayClaim, type SlotFacts, viewResources } from "./slotView.ts";
import { inStore, type StoreArgs, storeChoice } from "./facts.ts";
import { type CommandResult, failed, succeeded } from "./result.ts";
import { findRoot } from "./workspace.ts";

/**
 * Slots and locks (slotSchema.ts). A claim looks for a free slot and writes itself in one exclusive
 * section of the machine's SQLite store, so two agents can't both take the last slot; whatever
 * `--store` names, slots live there.
 */
export const onSqlite = (args: StoreArgs): StoreArgs => ({
  ...args,
  store: "sqlite",
  relay: undefined,
});

export const slotFacts = async (store: FactStore): Promise<SlotFacts> => ({
  resource: await store.list("resource"),
  claim: await store.list("claim"),
  waiting: await store.list("waiting"),
  release: await store.list("release"),
  renewal: await store.list("renewal"),
});

/** What a claim asks for. Times are in ms; null for no wait, no lease, or no process. */
export interface Claiming {
  readonly resource: string;
  readonly holder: string;
  readonly pid: number | null;
  readonly leaseMs: number | null;
  readonly waitMs: number | null;
  readonly everyMs: number;
  readonly note: string | null;
  /** Told once, with who holds the slots, when the claim gets in line to wait. */
  readonly onWait?: (holders: readonly string[]) => void;
}

/** What a claim got: its id, or none when the resource stayed full, and who held it last looked. */
export interface Claimed {
  readonly claim: string | null;
  readonly resource: string;
  readonly holders: readonly string[];
  readonly waitedMs: number;
}

const isoAfter = (ctx: Context, ms: number | null): string | null =>
  ms === null ? null : new Date(ctx.now() + ms).toISOString();

/** One look, in the exclusive section: claims a slot if one's free, or gets in line if waiting. */
const attempt = (ctx: Context, store: FactStore, ask: Claiming, line: string | null) =>
  store.exclusive(async () => {
    const here = hereOf(ctx);
    const at = here.now;
    const view = viewResources(await slotFacts(store), here).find(
      (each) => each.resource === ask.resource,
    );
    const holders = view?.held.map((claim) => claim.holder) ?? [];
    const where = { resource: ask.resource, holder: ask.holder, machine: ctx.env.machine };
    if (mayClaim(view, line)) {
      const claim: Fact = {
        type: "claim",
        ...where,
        pid: ask.pid,
        expires: isoAfter(ctx, ask.leaseMs),
        waited: line,
        note: ask.note,
        at,
      };
      await store.write([claim]);
      return { claim: factId(claim), line, holders };
    }
    if (line !== null || ask.waitMs === null) {
      return { claim: null, line, holders };
    }
    const wait: Fact = {
      type: "waiting",
      ...where,
      pid: ctx.env.pid,
      expires: isoAfter(ctx, ask.waitMs),
      at,
    };
    await store.write([wait]);
    return { claim: null, line: factId(wait), holders };
  });

/** Leaves the line, on record: a release naming the wait, so its end has a time. */
const giveUp = async (ctx: Context, store: FactStore, line: string, holder: string) => {
  const gaveUp: Fact = {
    type: "release",
    claim: line,
    by: holder,
    at: new Date(ctx.now()).toISOString(),
  };
  await store.write([gaveUp]);
};

/** Claims a slot in the store, waiting in line for up to `waitMs` when one is asked for. */
export const claimIn = async (ctx: Context, store: FactStore, ask: Claiming): Promise<Claimed> => {
  const began = ctx.now();
  let line: string | null = null;
  for (;;) {
    const got = await attempt(ctx, store, ask, line);
    if (line === null && got.line !== null) {
      ask.onWait?.(got.holders);
    }
    line = got.line;
    const waitedMs = ctx.now() - began;
    if (got.claim !== null || ask.waitMs === null || waitedMs >= ask.waitMs) {
      if (got.claim === null && line !== null) {
        await giveUp(ctx, store, line, ask.holder);
      }
      return { claim: got.claim, resource: ask.resource, holders: got.holders, waitedMs };
    }
    await ctx.sleep(Math.min(ask.everyMs, ask.waitMs - waitedMs));
  }
};

/** Opens the machine's SQLite store as the author, for the slot commands. */
const onMachine = async <T>(
  ctx: Context,
  from: string,
  args: StoreArgs,
  body: (store: FactStore, me: string) => Promise<CommandResult<T>>,
): Promise<CommandResult<T>> => {
  const root = await findRoot(ctx, from);
  if (root === undefined) {
    return failed("ROOT_NOT_FOUND", `no pnpm-workspace.yaml at or above ${from}`);
  }
  const choice = storeChoice(onSqlite(args));
  if (!choice.success) {
    return choice;
  }
  const me = choice.data.author;
  return me === null
    ? failed("AUTHOR_REQUIRED", "name yourself with --author: a slot is held by someone")
    : inStore(ctx, root, choice.data, (store) => body(store, me));
};

/** `dalbo claim`: a slot on a resource, as `--author`. */
export const claimSlot = (
  ctx: Context,
  from: string,
  args: StoreArgs,
  ask: Omit<Claiming, "holder">,
): Promise<CommandResult<Claimed>> =>
  onMachine(ctx, from, args, async (store, me) =>
    succeeded(await claimIn(ctx, store, { ...ask, holder: me })),
  );

/** Gives back claims; nothing else needs the store's lock, as a release only frees a slot. */
const releaseAll = async (
  ctx: Context,
  store: FactStore,
  me: string,
  claims: readonly Stored<"claim">[],
): Promise<readonly string[]> => {
  const at = new Date(ctx.now()).toISOString();
  await store.write(
    claims.map((claim): Fact => ({ type: "release", claim: claim.id, by: me, at })),
  );
  return claims.map((claim) => claim.id);
};

/**
 * `dalbo release <claim or resource>`: a claim by its id; or, by a resource's name, every claim
 * you hold on it. Anyone may release any claim by id: it's recorded who did.
 */
export const releaseSlot = (
  ctx: Context,
  from: string,
  args: StoreArgs,
  target: string,
): Promise<CommandResult<readonly string[]>> =>
  onMachine(ctx, from, args, async (store, me) => {
    const facts = await slotFacts(store);
    const held = viewResources(facts, hereOf(ctx)).flatMap((view) => view.held);
    const named = held.filter((claim) => claim.resource === target && claim.holder === me);
    if (named.length > 0) {
      return succeeded(await releaseAll(ctx, store, me, named));
    }
    const found = byId(held, target, "held claim");
    return found.success ? succeeded(await releaseAll(ctx, store, me, [found.data])) : found;
  });

/** What `dalbo renew` did: the claims renewed, and when their lease now ends. */
export interface Renewed {
  readonly claims: readonly string[];
  readonly expires: string;
}

/**
 * `dalbo renew <claim or resource> [--for minutes]`: moves a leased claim's end to `--for` minutes
 * (60) from now; by a resource's name, every leased claim you hold on it. A claim tied only to a
 * process has no lease to move.
 */
export const renewSlot = (
  ctx: Context,
  from: string,
  args: StoreArgs,
  given: { readonly target: string | undefined; readonly forMinutes: string | undefined },
): Promise<CommandResult<Renewed>> => {
  const minutes = given.forMinutes === undefined ? 60 : Number(given.forMinutes);
  if (!Number.isFinite(minutes) || minutes <= 0) {
    return Promise.resolve(failed("TIMEOUT_INVALID", "renew: --for is minutes, more than 0"));
  }
  return onMachine(ctx, from, args, async (store, me) => {
    const held = viewResources(await slotFacts(store), hereOf(ctx)).flatMap((view) => view.held);
    const named = held.filter((claim) => claim.resource === given.target && claim.holder === me);
    const found =
      named.length > 0 ? succeeded(named) : byId(held, given.target ?? "", "held claim");
    if (!found.success) {
      return found;
    }
    const claims = [found.data].flat();
    if (claims.some((claim) => claim.expires === null)) {
      return failed("NOT_LEASED", "renew: that claim ends with its process, and has no lease");
    }
    const now = ctx.now();
    const at = new Date(now).toISOString();
    const expires = new Date(now + minutes * 60_000).toISOString();
    await store.write(
      claims.map((claim): Fact => ({ type: "renewal", claim: claim.id, by: me, expires, at })),
    );
    return succeeded({ claims: claims.map((claim) => claim.id), expires });
  });
};

/** A claim's options as typed: seconds and minutes, as numbers. */
export interface ClaimOptions {
  readonly resource: string | undefined;
  readonly wait: boolean;
  readonly timeout: string | undefined;
  readonly every: string | undefined;
  readonly forMinutes: string | undefined;
  readonly pid: string | undefined;
  readonly note: string | undefined;
}

const numberOr = (text: string | undefined, fallback: number | null): number | null =>
  text === undefined ? fallback : Number(text);

/**
 * A claim from its options: wait up to `--timeout` seconds (600) if `--wait`, looking every
 * `--every` (5); hold for `--for` minutes, or for 60 unless `--pid` ties the claim to a process.
 */
export const claimingOf = (given: ClaimOptions): CommandResult<Omit<Claiming, "holder">> => {
  const pid = numberOr(given.pid, null);
  const lease = numberOr(given.forMinutes, pid === null ? 60 : null);
  const wait = given.wait ? numberOr(given.timeout, 600) : null;
  const every = given.every === undefined ? 5 : Number(given.every);
  const numbers = [pid, lease, wait, every].filter((value) => value !== null);
  if (
    given.resource === undefined ||
    numbers.some((value) => !Number.isFinite(value) || value < 0)
  ) {
    return failed(
      "TIMEOUT_INVALID",
      "claim <resource>: --timeout, --every, --for and --pid are numbers",
    );
  }
  return succeeded({
    resource: given.resource,
    pid,
    leaseMs: lease === null ? null : lease * 60_000,
    waitMs: wait === null ? null : wait * 1000,
    everyMs: Math.max(every, 0.1) * 1000,
    note: given.note ?? null,
  });
};
