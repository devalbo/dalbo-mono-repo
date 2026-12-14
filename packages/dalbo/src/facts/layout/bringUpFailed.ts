import type { Agent } from "../sliceSchema.ts";
import { whyOf } from "../storeWriteError.ts";

/**
 * An author's Evolu database that couldn't be brought up: whose, and why. Its own file, so `facts
 * migrate` can tell it apart without importing what opens the stores (slice-003a2a, Design 8).
 */
export class EvoluBringUpFailed extends Error {
  readonly author: Agent;

  constructor(author: Agent, cause: unknown) {
    super(whyOf(cause), { cause });
    this.author = author;
  }
}
