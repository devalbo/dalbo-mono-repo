import type { FoundIn, ShownWords } from "dalbo-brands";

/** One thing package-rules refuses: what it's counted as, where, and its line (slice-023h). */
export interface Refusal extends FoundIn {
  readonly line: ShownWords;
}
