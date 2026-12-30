import type { UnknownError } from "@evolu/common";
import { counted, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { EvoluRefusedError } from "./evoluRefusedError.ts";

/** What a batch's mutations are told: only the last settles the batch, which Evolu stores at once. */
export interface Settles {
  readonly onSuccess?: () => void;
  readonly onError?: (error: UnknownError) => void;
}

const mutationsSchema = counted("mutations of a batch", z.int().nonnegative());
type Mutations = Inferred<typeof mutationsSchema>;

/** Which mutation of a batch one is, from none, and how many the batch has. */
interface InBatch {
  readonly index: Mutations;
  readonly count: Mutations;
}

/** How a batch's promise is settled. */
interface BatchPromise {
  readonly resolve: () => void;
  readonly reject: (error: Error) => void;
}

/** The options for mutation `index` of `count`: the last resolves or rejects the batch's promise. */
export const settlesBatch = (
  { index, count }: InBatch,
  { resolve, reject }: BatchPromise,
): Settles =>
  index < count - 1
    ? {}
    : {
        onSuccess: resolve,
        onError: (error) => {
          reject(new EvoluRefusedError(error));
        },
      };
