import { counted, type Inferred, nonEmptyFreeText } from "dalbo-brands";
import { agentSchema, labelSchema, referenceFreeTextSchema, type StoreLockedOf } from "dalbo-facts";
import { z } from "zod";
import { slikNamedSchema } from "#src/pages/templates/slikShapes.ts";

/**
 * slice-049, messages' seam: every refusal of messages, as data. By cl-albo1, 2026-12-29, the third version. In
 * `packages/dalbo/src/sliks/messages/`, till the move. **The case is what's told, and not a code:** two codes have
 * two cases each, `LABEL_UNKNOWN` and `REFERENCE_NOT_YET`. `TEXT_REQUIRED` and `STORE_LOCKED` have one here, and another sentence that never leaves
 * the top or the store: no file at a path, and a lock not had before anything was done. No case names a flag, a command or a code: the top knows those (`saying.contract.ts`).
 */

export const charactersSchema = counted("characters in a message's text", z.int().min(0));
export const shownCountSchema = counted("messages shown and not marked", z.int().min(1));

/** A sentence made in `facts`, passed on as it is: for `label-rule` alone, and a test holds it to that. No new case has one. */
export const refusalWordsSchema = nonEmptyFreeText("a refusal's words, made in facts");

/** The rules of a label that `facts` holds, by their codes there. */
export const labelRuleSchema = z.enum([
  "LABEL_NOT_HERE",
  "LABEL_NOT_YOURS",
  "REASON_NEEDED",
  "REASON_NOT_TAKEN",
  "ALREADY_SAID",
]);

const labels = z.array(labelSchema).min(1);

export const refusalSchema = z.discriminatedUnion("is", [
  // sending
  z.strictObject({ is: z.literal("text-missing") }),
  z.strictObject({
    is: z.literal("text-too-long"),
    length: charactersSchema,
    most: charactersSchema,
  }),
  z.strictObject({ is: z.literal("to-its-writer"), writer: agentSchema }),
  z.strictObject({ is: z.literal("asks-nobody") }),
  z.strictObject({ is: z.literal("message-not-there"), named: referenceFreeTextSchema }),
  z.strictObject({
    is: z.literal("supersedes-anothers"),
    named: referenceFreeTextSchema,
    writer: agentSchema,
  }),
  z.strictObject({ is: z.literal("about-not-there"), named: referenceFreeTextSchema }),
  z.strictObject({ is: z.literal("about-not-read"), named: referenceFreeTextSchema }),
  z.strictObject({ is: z.literal("label-not-listed"), label: labelSchema, listed: labels }),
  z.strictObject({ is: z.literal("label-not-at-entry"), label: labelSchema, atEntry: labels }),
  // labelling
  z.strictObject({ is: z.literal("reference-not-read"), named: referenceFreeTextSchema }),
  z.strictObject({
    is: z.literal("label-on-not-listed"),
    on: slikNamedSchema,
    label: labelSchema,
    listed: labels,
  }),
  z.strictObject({ is: z.literal("labelled-not-there"), on: slikNamedSchema }),
  z.strictObject({
    is: z.literal("label-rule"),
    on: slikNamedSchema,
    rule: labelRuleSchema,
    words: refusalWordsSchema,
  }),
  // reading
  z.strictObject({ is: z.literal("box-file-with-no-row"), file: slikNamedSchema }),
  z.strictObject({ is: z.literal("not-who-runs-it"), agent: agentSchema, runs: agentSchema }),
]);

/** Messages were shown, and the lock wasn't had to mark them. `locked` is the store's own, handed back unread, for the top to say. */
export interface ShownNotMarked {
  readonly is: "shown-not-marked";
  readonly shown: Inferred<typeof shownCountSchema>;
  readonly locked: StoreLockedOf;
}

export type MessagesRefusal = Inferred<typeof refusalSchema> | ShownNotMarked;
