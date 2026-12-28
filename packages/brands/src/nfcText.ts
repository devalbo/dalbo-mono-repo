import { z } from "zod";
import type { Inferred } from "./inferred.ts";

/**
 * Text in Unicode Normalization Form C (tooling/spec/CANONICAL-CBOR.md §1.1): the only text the
 * canonical profile signs or reads. Every text schema that can end up signed is made from
 * `nfcTextSchema`, so text in another form is refused
 * where it's parsed, never first at signing; and every place people type passes what they typed
 * through `typedText` first, so they're never refused for it.
 */

/**
 * A lone surrogate: half of a pair with no other half. In `u` mode a whole pair reads as one code
 * point, so only a lone half matches. UTF-8 can't write one: CBOR's writer puts U+FFFD in its
 * place, so two texts that differ there would be signed as the same bytes. `isWellFormed` would
 * say the same, but it's ES2024, and a compiled engine's QuickJS may not have it.
 */
const LONE_SURROGATE = /\p{Cs}/u;

/** What a schema says of text that isn't well-formed, or isn't in Normalization Form C. */
const NFC_TEXT = "must be well-formed Unicode in Normalization Form C (NFC)";

/**
 * Text that's well-formed (no lone surrogate) and already in Normalization Form C: `normalize`
 * leaves a lone surrogate as it is, so it's checked on its own.
 */
const nfcTextSchema = z
  .string()
  .refine((text) => !LONE_SURROGATE.test(text) && text === text.normalize("NFC"), NFC_TEXT);

/** Whether `text` is so already. */
const isNfcText = (text: z.input<typeof nfcTextSchema>): boolean =>
  nfcTextSchema.safeParse(text).success;

/**
 * What someone typed, as a schema reads it: trimmed at both ends, any lone surrogate made U+FFFD
 * (as a writer would), and in Normalization Form C.
 */
const typedTextSchema = z
  .string()
  .transform((raw) =>
    raw
      .trim()
      .replaceAll(/\p{Cs}/gu, "\uFFFD")
      .normalize("NFC"),
  )
  .brand<"TypedText">();
type TypedText = Inferred<typeof typedTextSchema>;

const typedText = (raw: z.input<typeof typedTextSchema>): TypedText => typedTextSchema.parse(raw);

export { isNfcText, nfcTextSchema, typedText };
