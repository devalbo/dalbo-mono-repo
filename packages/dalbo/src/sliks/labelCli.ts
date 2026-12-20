import { merge, object } from "@optique/core";
import { shownWords } from "dalbo-brands";
import { argumentOf, nameOf, valuedOf } from "../catalog/parsers.ts";
import { refuse } from "../cli/args.ts";
import { author, relay, writeOf } from "../cli/sliceCli.ts";
import { wrote } from "../cli/slicePrint.ts";
import {
  becauseFreeTextSchema,
  labelSchema,
  referenceFreeTextSchema,
} from "../facts/kinds/brands.ts";
import { recorded } from "../recording/recorded.ts";
import { WHY } from "../recording/why.ts";
import { labelSlik, slikReferenceOf } from "./label.ts";

const labelWords = object({
  slik: argumentOf(
    "label",
    "slik",
    referenceFreeTextSchema,
    referenceFreeTextSchema.parse("cl-vk7/181"),
  ),
  label: argumentOf("label", "label", labelSchema, labelSchema.parse("accepted")),
  reason: valuedOf(
    "reason",
    becauseFreeTextSchema,
    "TEXT",
    becauseFreeTextSchema.parse("a reason"),
  ),
  author,
  relay,
});

/**
 * `dalbo label <slik> <label> [--reason "<why>"]` (slice-012c, Design 1; R10): a message labelled,
 * said as `slice assign` says its write; `--because` is the run's, as every command's.
 */
export const LABEL = recorded(nameOf("label"), merge(labelWords, WHY), async (ctx, asked, cwd) => {
  const reference = slikReferenceOf(asked.slik);
  if (!reference.success) return refuse(ctx, reference.error);
  const given = { reference: reference.data, label: asked.label, reason: asked.reason ?? null };
  const what = shownWords(`${asked.slik} labelled ${asked.label}`);
  return wrote(ctx, what, await labelSlik(ctx, cwd, writeOf(asked), given));
});
