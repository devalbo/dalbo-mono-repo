import type { Inferred, ShownWords } from "dalbo-brands";
import type { codemodExitSchema } from "#src/codemod.contract.ts";

/** What's printed, and what it ends with: a report on stdout, a refusal on stderr. */
export interface Ended {
  readonly lines: readonly ShownWords[];
  readonly exit: Inferred<typeof codemodExitSchema>;
}
