import type { Agent, FactTypeName } from "dalbo-facts";
import { problemIn, type SaysOfItself, type WriteFailed } from "dalbo-store-interface";
import type { FaultFound } from "#src/recording/trouble/problems.ts";
import { writtenTo } from "./writingOf.ts";

/** A write a store refused, for its report: which store, what was wrong and where, and what each store has of it (slice-033d2, Designs 1 and 2), as the store says it (slice-062e). */

/** What a refused write was: whose, of which rows, and what's asked of the store it was given to. */
export interface Refusing extends Pick<SaysOfItself, "writeFailed"> {
  readonly me: Agent;
  readonly types: readonly FactTypeName[];
}

/** `error` put to the store: how it says it, and the fault for its report. */
interface Refused {
  readonly after: WriteFailed["after"];
  readonly fault: FaultFound;
}

export const refusedFault = (error: Error, { me, types, writeFailed }: Refusing): Refused => {
  const { stores, where, left, after } = writeFailed(error, me);
  return {
    after,
    fault: {
      stores: stores.map(({ shown }) => shown),
      problem: problemIn(error),
      where,
      writing: writtenTo(types, left),
    },
  };
};
