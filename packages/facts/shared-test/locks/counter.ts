import { counted, type Inferred } from "dalbo-brands";
import { z } from "zod";

const timesSchema = counted("how many times something was done", z.int().nonnegative());
export type Times = Inferred<typeof timesSchema>;

/** How many times something was done, counted as it's done. */
export class Counter {
  #times: Times = 0;

  get times(): Times {
    return this.#times;
  }

  /** Once more: how many that makes. */
  next(): Times {
    this.#times += 1;
    return this.#times;
  }
}
