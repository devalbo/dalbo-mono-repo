import type { z } from "zod";
import { shownWords, type shownWordsSchema } from "./declaredLeaves.ts";

/** The name of what isn't built, as it's written at the stub: read here, by the words' own schema. */
type What = z.input<typeof shownWordsSchema>;

/**
 * What a contract's stub throws until the builder writes its body in place: the design gives each exposed function
 * where it will be, typed, so a step or a test written against the contract compiles, runs, and fails by this alone.
 * None is left at a landing.
 */
export class NotBuilt extends Error {
  constructor(what: What) {
    super(`not built yet: ${shownWords(what)}`);
    this.name = "NotBuilt";
  }
}

/** A stub's body. */
export const notBuilt = (what: What): never => {
  throw new NotBuilt(what);
};
