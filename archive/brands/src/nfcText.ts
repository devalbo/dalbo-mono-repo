/**
 * Text in Unicode Normalization Form C (tooling/spec/CANONICAL-CBOR.md §1.1): the only text the
 * canonical profile signs or reads. Every text schema that can end up signed refines its string
 * with `isNfcText` (`z.string().refine(isNfcText, NFC_TEXT)`), so text in another form is refused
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

/**
 * Whether `text` is well-formed (no lone surrogate) and already in Normalization Form C:
 * `normalize` leaves a lone surrogate as it is, so it's checked on its own.
 */
const isNfcText = (text: string): boolean =>
  !LONE_SURROGATE.test(text) && text === text.normalize("NFC");

/** What a schema says of text that isn't well-formed, or isn't in Normalization Form C. */
const NFC_TEXT = "must be well-formed Unicode in Normalization Form C (NFC)";

/**
 * What someone typed, as a schema reads it: trimmed at both ends, any lone surrogate made U+FFFD
 * (as a writer would), and in Normalization Form C.
 */
const typedText = (raw: string): string =>
  raw
    .trim()
    .replaceAll(/\p{Cs}/gu, "\uFFFD")
    .normalize("NFC");

export { isNfcText, NFC_TEXT, typedText };
