import type { ShownWords } from "dalbo-brands";
import {
  type FilePath,
  type DalboFacts,
  type FactId,
  type FactOf,
  type Timestamp,
  type Agent,
  type Repo,
  type HeldStore,
  type RepoId,
} from "dalbo-facts";
import type { WriterStores } from "./storeAccess.ts";
import type { Joined } from "#src/adapters/recordingPorts.ts";

/**
 * A fact as written: the fact, its id, the stores it went to, and whether they took it new (the
 * same again isn't).
 */
export interface Signed {
  readonly fact: FactOf<DalboFacts>;
  readonly id: FactId;
  readonly into: readonly HeldStore[];
  readonly written: boolean;
}

/** Who writes and when, in which repo (its moniker and its folder), and the stores, for a fact being made. */
export interface Signing {
  readonly me: Agent;
  /** What a command dalbo suggests takes to run as `me`: `--author`, or nothing (`asMeOf`). */
  readonly asMe: ShownWords;
  readonly at: Timestamp;
  readonly repo: Repo;
  /** The repo's id, which every row it writes holds (slice-003a2a). */
  readonly repoId: RepoId;
  readonly root: FilePath;
}

/** Facts written together: one at least. */
export type SomeFacts = readonly [FactOf<DalboFacts>, ...FactOf<DalboFacts>[]];

/** Each of them, as written. */
export type SomeSigned = readonly [Signed, ...Signed[]];

/** Facts to write together, and what else making them worked out, for after they're written. */
export interface Made<E> {
  readonly facts: SomeFacts;
  readonly extra: E;
}

/** What a write of several facts did: each as signed, and what making them worked out. */
export interface SignedWith<E> {
  readonly signed: SomeSigned;
  readonly extra: E;
}

/** The stores a write goes into: every one the folder holds, through parity, or the one opened. */
export const intoOf = ({ kind, holds }: WriterStores): readonly HeldStore[] =>
  kind === "parity" ? holds : [kind];

/** No rows to carry: a command not recorded. */
export const NOTHING_JOINED: Joined = { facts: [], settle: () => Promise.resolve() };

/** Nothing to write, found by making: what making worked out, with no facts. */
export interface Unmade<E> {
  readonly facts: null;
  readonly extra: E;
}

/** What a write that may have found nothing to write did: its facts as signed, or null. */
export interface MaybeSigned<E> {
  readonly signed: SomeSigned | null;
  readonly extra: E;
}
