import { heldStoreSchema } from "dalbo-facts";
import {
  type StoreProblem,
  storeProblemSchema,
  type LineUnreadableError,
  type Where,
} from "dalbo-store-interface";
import type { Writing } from "./storeFault.contract.ts";
import type { Trouble } from "./trouble.contract.ts";

/** A store's fault as a refusal has it, and which stores it's put down to (slice-033d, Design 3). */

/** A line of the JSON store's that's no fact, by its log and its place in it, and never what's in it. */
export const lineProblem = ({ log, line }: LineUnreadableError): StoreProblem =>
  storeProblemSchema.parse({ is: "log-line", log, line });

type Fault = Extract<Trouble, { readonly is: "store-fault" }>;
export type FaultCode = Fault["code"];
/** A store's fault as its refusal has it: which stores, one at least, what was wrong and where, and what was being written: null for either that isn't known, and never left out. */
export interface FaultFound extends Pick<Fault, "stores" | "problem"> {
  readonly where: Where | null;
  readonly writing: Writing | null;
}

/** Which of `compared` a difference is put down to: the one the rest agree without, or all of them where none can be told. */
export const storesAtFault = (
  odd: ReadonlySet<Fault["stores"][number]>,
  compared: Fault["stores"],
): Fault["stores"] => {
  const [one] = odd;
  const isOneOfMany = odd.size === 1 && one !== undefined && compared.length > 2;
  return heldStoreSchema.options.filter((store) =>
    isOneOfMany ? store === one : compared.includes(store) || odd.has(store),
  );
};
