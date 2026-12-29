import { merge, multiple, object, optional } from "@optique/core";
import { timestampSchema } from "dalbo-facts";
import { argumentOf, flagAsOf, nameOf } from "#src/catalog/parsers.ts";
import { PASSED, settle } from "#src/cli/args.ts";
import { author, relay } from "#src/cli/sliceCli.ts";
import { recorded } from "#src/recording/recorded.ts";
import { WHY } from "#src/recording/why.ts";
import { checksOfSchema } from "./checks.contract.ts";
import { checksAsked } from "./checksAsked.ts";
import { checksPrinted } from "./checksPrinted.ts";

/** `dalbo view checks` (slice-046f1): who has this computer's workers now, and who's waiting. It opens no store, and changes nothing. */

const VIEW = "view checks";
const TYPED = argumentOf(VIEW, "check", checksOfSchema, checksOfSchema.parse("slice-001"));
const EXIT_CODE = flagAsOf(VIEW, "exit-code");
const WORDS = object({ typed: multiple(TYPED), exitCode: optional(EXIT_CODE), author, relay });

export const VIEW_CHECKS = recorded(nameOf(VIEW), merge(WORDS, WHY), async (ctx, asked) => {
  const checks = await checksAsked(ctx, asked.typed);
  return settle(ctx, checks, (found) => {
    const now = timestampSchema.parse(new Date(ctx.now()).toISOString());
    ctx.print(checksPrinted(found, now));
    if (asked.exitCode !== true || found.there.length === 0) return PASSED;
    ctx.recording?.found();
    return 1;
  });
});
