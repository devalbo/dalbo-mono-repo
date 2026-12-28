import { merge, object, optional } from "@optique/core";
import { author, relay } from "#src/catalog/common.ts";
import { flagOf } from "#src/catalog/parsers.ts";
import { WHY } from "#src/recording/why.ts";
import { whoWords } from "#src/sliks/agentAsked.ts";
import { lookedForBy } from "#src/sliks/reads/looks.ts";

/**
 * `poll`'s words (slice-012d, Design 7), apart from its body, so `sliks receipts` and `slices
 * --changed` can read a `poll` run back as a look without importing `poll` itself.
 */

export const pollWords = merge(
  object({
    who: whoWords("poll"),
    exitCode: optional(flagOf("exit-code")),
    check: optional(flagOf("check")),
    author,
    relay,
  }),
  WHY,
);

/** A `poll` as a look, its agent's; a `--check` is none (the contract's answer 1, at the build). */
export const POLL_LOOKS = lookedForBy("poll", pollWords, (asked) => asked.check === true);

/** A `poll --check`, which a hook runs, not the agent (slice-046c, Design 3); null for any other run. */
export const POLL_CHECKS = lookedForBy("poll", pollWords, (asked) => asked.check !== true);
