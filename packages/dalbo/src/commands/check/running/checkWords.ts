import { merge, multiple, object, withDefault } from "@optique/core";
import { flagOf, optionOf } from "#src/catalog/parsers.ts";
import { author } from "#src/cli/sliceCli.ts";
import { beforeSchema, reviewingSchema } from "#src/commands/check/dalboCheck.contract.ts";
import { WHY } from "#src/recording/why.ts";

/** What `dalbo check` may be given (slice-003a4). */

const STEP = beforeSchema.parse("review");
const DOCS = reviewingSchema.parse("docs");

const before = optionOf("before", beforeSchema, "STEP", STEP);
const reviewing = optionOf("reviewing", reviewingSchema, "WHAT", DOCS);

export const checkWords = merge(
  object({
    before: withDefault(before, null),
    reviewing: multiple(reviewing),
    stopAtFirstFailure: withDefault(flagOf("stop-at-first-failure"), false),
    cached: withDefault(flagOf("cached"), false),
    author,
  }),
  WHY,
);
