import type { Context } from "../adapters/ports.ts";
import { type CONFIDENCES, VERIFIED } from "../facts/coordSchema.ts";
import type { Stored } from "../facts/schema.ts";
import type { FactStore } from "../facts/store.ts";
import {
  type Evidence,
  type EvidenceFacts,
  evidenceOf,
  gitNowOf,
  pinned,
} from "./beliefEvidence.ts";
import { newestFirst, ofRepo, type Signed, signAndWrite } from "./coord.ts";
import { type StoreArgs, withStore } from "./facts.ts";
import { profiled } from "./profiles.ts";
import { type CommandResult, failed, succeeded } from "./result.ts";

type Confidence = (typeof CONFIDENCES)[number];

/** What an observation adds to a belief: how it was checked, what was seen, what it rests on. */
export interface Observation {
  readonly checked?: string;
  readonly seen?: string;
  /** `branch:<name>`, `path:<file>`, `slot:<resource>`, `belief:<key>`; branches and files get pinned. */
  readonly depends?: readonly string[];
}

/** A verified belief claims an observation, so it must say how it was checked. */
const unchecked = (confidence: string | undefined, checked: string | undefined): boolean =>
  VERIFIED.some((each) => each === confidence) && checked === undefined;

const UNCHECKED = "a verified belief says how it was checked: give --checked";

/**
 * `dalbo belief set <key> --statement … --confidence … [--checked …] [--seen …] [--depends …]`:
 * what you believe about this repo now, how sure you are, and the observation behind it. Setting a
 * key again replaces it. Beliefs live only in the store.
 */
export const setBelief = (
  ctx: Context,
  from: string,
  args: StoreArgs,
  given: {
    readonly key?: string;
    readonly statement?: string;
    readonly confidence?: string;
    readonly section?: string;
  } & Observation,
): Promise<CommandResult<Signed>> => {
  if (given.statement === undefined || given.confidence === undefined) {
    return Promise.resolve(
      failed(
        "BELIEF_INVALID",
        "belief set <key>: give --statement and --confidence (verified, verified-negative, reported, assumed)",
      ),
    );
  }
  if (unchecked(given.confidence, given.checked)) {
    return Promise.resolve(failed("BELIEF_INVALID", UNCHECKED));
  }
  return signAndWrite(ctx, from, args, async ({ at, repo, store, me }) => {
    const known = await profiled(store, repo, me);
    if (!known.success) {
      return known;
    }
    const depends = await pinned(ctx, from, given.depends ?? []);
    return depends.success
      ? succeeded({
          type: "belief",
          repo,
          key: given.key,
          section: given.section ?? null,
          statement: given.statement,
          confidence: given.confidence,
          checked: given.checked ?? null,
          seen: given.seen ?? null,
          depends: depends.data,
          at,
        })
      : depends;
  });
};

/** The belief `me` holds now under a key in this repo, if any: each clanker's are its own. */
const heldIn = async (
  store: FactStore,
  repo: string,
  me: string,
  key: string | undefined,
): Promise<BeliefView | undefined> =>
  viewBeliefs(ofRepo(await store.list("belief"), repo)).find(
    (belief) => belief.key === key && belief.author === me,
  );

/**
 * `dalbo belief refresh <key>`: observed again, now. It keeps its words and section; a new
 * confidence, check, values or dependencies replace the old ones, and its branches and files are
 * pinned again where they are now.
 */
export const refreshBelief = (
  ctx: Context,
  from: string,
  args: StoreArgs,
  given: { readonly key?: string; readonly confidence?: string } & Observation,
): Promise<CommandResult<Signed>> =>
  signAndWrite(ctx, from, args, async ({ at, repo, store, me }) => {
    const known = await profiled(store, repo, me);
    if (!known.success) {
      return known;
    }
    const held = await heldIn(store, repo, me, given.key);
    if (held === undefined) {
      return failed(
        "BELIEF_NOT_HELD",
        `belief refresh: you hold no belief ${String(given.key)} (each clanker refreshes its own)`,
      );
    }
    const confidence = given.confidence ?? held.confidence;
    const checked = given.checked ?? held.checked ?? undefined;
    if (unchecked(confidence, checked)) {
      return failed("BELIEF_INVALID", UNCHECKED);
    }
    const names = given.depends ?? held.depends.map((each) => each.replace(/@[0-9a-f]+$/u, ""));
    const depends = await pinned(ctx, from, names);
    return depends.success
      ? succeeded({
          type: "belief",
          repo,
          key: held.key,
          section: held.section,
          statement: held.statement,
          confidence,
          checked: checked ?? null,
          seen: given.seen ?? held.seen,
          depends: depends.data,
          at,
        })
      : depends;
  });

/** `dalbo belief drop <key>`: a belief that no longer matters, taken off the list; its section kept. */
export const dropBelief = (
  ctx: Context,
  from: string,
  args: StoreArgs,
  key: string | undefined,
): Promise<CommandResult<Signed>> =>
  signAndWrite(ctx, from, args, async ({ at, repo, store, me }) =>
    succeeded({
      type: "belief",
      repo,
      key,
      section: (await heldIn(store, repo, me, key))?.section ?? null,
      statement: null,
      confidence: null,
      checked: null,
      seen: null,
      depends: null,
      at,
    }),
  );

/** A belief held now: the latest statement for its repo and key, and the observation behind it. */
export interface BeliefView {
  readonly repo: string;
  readonly key: string;
  readonly section: string | null;
  readonly statement: string;
  readonly confidence: Confidence;
  readonly checked: string | null;
  readonly seen: string | null;
  /** What it rests on, pinned; empty when it names nothing. */
  readonly depends: readonly string[];
  readonly at: string;
  readonly author: string | null;
}

/**
 * The beliefs held: each clanker's own, the latest per repo, clanker and key, dropped ones left
 * out; by repo, then clanker, then section (those with none last), then key.
 */
export const viewBeliefs = (beliefs: readonly Stored<"belief">[]): readonly BeliefView[] => {
  const latest = new Map<string, Stored<"belief">>();
  for (const belief of beliefs.toSorted(newestFirst)) {
    const key = `${belief.repo}\n${String(belief.author)}\n${belief.key}`;
    if (!latest.has(key)) {
      latest.set(key, belief);
    }
  }
  return [...latest.values()]
    .flatMap((belief) =>
      belief.statement === null || belief.confidence === null
        ? []
        : [
            {
              repo: belief.repo,
              key: belief.key,
              section: belief.section,
              statement: belief.statement,
              confidence: belief.confidence,
              checked: belief.checked,
              seen: belief.seen,
              depends: belief.depends === null ? [] : belief.depends.split(" "),
              at: belief.at,
              author: belief.author,
            },
          ],
    )
    .toSorted(
      (a, b) =>
        a.repo.localeCompare(b.repo) ||
        (a.author ?? "").localeCompare(b.author ?? "") ||
        Number(a.section === null) - Number(b.section === null) ||
        (a.section ?? "").localeCompare(b.section ?? "") ||
        a.key.localeCompare(b.key),
    );
};

/** A belief held, with what has happened since it was stated. */
export interface BeliefWithEvidence extends BeliefView {
  readonly evidence: Evidence;
  /** How long ago it was stated: one factor among the evidence. */
  readonly ageMs: number;
}

/** The facts `dalbo beliefs` reads: this repo's beliefs and activity, and the machine's slots. */
const evidenceFactsIn = async (store: FactStore, repo: string): Promise<EvidenceFacts> => ({
  runStarted: ofRepo(await store.list("runStarted"), repo),
  runEnded: await store.list("runEnded"),
  mergeLanded: ofRepo(await store.list("mergeLanded"), repo),
  handOff: ofRepo(await store.list("handOff"), repo),
  agentState: ofRepo(await store.list("agentState"), repo),
  claim: await store.list("claim"),
  release: await store.list("release"),
  belief: ofRepo(await store.list("belief"), repo),
});

/**
 * `dalbo beliefs [--agent a]`: what each clanker believes about this repo now (or one clanker),
 * each belief with what has happened since.
 */
export const listBeliefs = async (
  ctx: Context,
  from: string,
  args: StoreArgs,
  clanker?: string,
): Promise<CommandResult<readonly BeliefWithEvidence[]>> => {
  const facts = await withStore(ctx, from, args, evidenceFactsIn);
  if (!facts.success) {
    return facts;
  }
  const held = viewBeliefs(facts.data.belief).filter(
    (belief) => clanker === undefined || belief.author === clanker,
  );
  const git = await gitNowOf(
    ctx,
    from,
    held.map((belief) => ({ depends: belief.depends.join(" ") })),
  );
  return succeeded(
    held.map((belief) => ({
      ...belief,
      evidence: evidenceOf({ ...belief, depends: belief.depends.join(" ") }, facts.data, git),
      ageMs: Math.max(0, ctx.now() - Date.parse(belief.at)),
    })),
  );
};
