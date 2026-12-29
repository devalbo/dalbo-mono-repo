import {
  type Agent,
  type FactTypeName,
  type HeldStore,
  JSONL_FS,
  StoreWriteError,
} from "dalbo-facts";
import { problemIn } from "dalbo-store-interface";
import { JournalLeftError } from "dalbo-store-json";
import type { FaultFound } from "#src/recording/trouble/problems.ts";
import { writeWhere } from "./faultWhere.ts";
import { eachTo, leftBy, writingOf } from "./writingOf.ts";

/** A write a store refused, for its report: which store, what was wrong and where, and what each store has of it (slice-033d2, Designs 1 and 2). */

/** Whether it's the JSON store's own write that failed, and its undo too, so it may hold it. */
export const mayHaveKept = (error: Error): error is JournalLeftError =>
  error instanceof JournalLeftError;

/** The store that didn't take it, by what it threw; with none named, the one it was written to. */
const storesRefusing = (error: Error, into: readonly HeldStore[]): readonly HeldStore[] => {
  if (error instanceof StoreWriteError) return [error.store];
  return mayHaveKept(error) ? [JSONL_FS] : into;
};

/** What a refused write was: whose, of which rows, and the stores they were for. */
export interface Refusing {
  readonly me: Agent;
  readonly into: readonly HeldStore[];
  readonly types: readonly FactTypeName[];
}

export const refusedFault = (error: Error, { me, into, types }: Refusing): FaultFound => {
  const stores = storesRefusing(error, into);
  // one that names no store, of a write to more than one, can't be told
  const [where = null] =
    stores.length === 1 ? stores.map((store) => writeWhere(error, store, me)) : [];
  return {
    stores,
    problem: problemIn(error),
    where,
    writing: writingOf(types, eachTo(types, into), leftBy(error)),
  };
};
