import type { Agent, HeldStore } from "dalbo-facts";
import type { ParityGap } from "#src/errors/storeParity.ts";
import type { KeptWhole, MadeWhole, RowOfA } from "./wholeStore.contract.ts";

/** What making several stores whole did, each row with its own fields, which it's said by (slice-062h, Design 2). */

type Several = Extract<MadeWhole, { readonly is: "several" }>;

/** A row as a store holds it: which it is, and its fields as stored, to keep it again and to say it by. */
export interface HeldRowOf extends RowOfA, Pick<ParityGap, "fact"> {}

/** The row's own fields as a store gave them, `ParityGap`'s, where the contract lets a field be anything. */
type WithFact<Said> = Said & Pick<HeldRowOf, "fact">;
/** What was copied, and what was left. */
export interface Filled {
  readonly copied: readonly WithFact<Several["copied"][number]>[];
  readonly left: readonly WithFact<Several["left"][number]>[];
}

/** What was done, each row with its fields. */
export interface CopiedWhole extends Filled {
  readonly is: "several";
  readonly made: readonly HeldStore[];
}
/** The stores together: what's asked of any, and each row told with its fields. */
export interface SeveralKeptWhole extends KeptWhole {
  readonly madeWhole: (runner: Agent) => Promise<CopiedWhole>;
}
