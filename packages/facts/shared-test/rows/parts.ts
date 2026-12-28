import { type ShownWords, shownWords, type shownWordsSchema } from "dalbo-brands";
import type { z } from "zod";
import { relayAddressSchema } from "#src/stores/relayAddress.ts";

/**
 * Test values the scrubber would take, built from their parts as a test runs (slice-022c, Design 2;
 * devalbo: "All the scrubber takes"): the scrubber sees each whole, and no file's own text holds one
 * for a host's scanner or the secrets scan to find.
 */

/** A part as a test writes it. */
type Part = z.input<typeof shownWordsSchema>;

/** A relay's address: `ws`, `://` and the rest. */
export const wsAt = (rest: Part): ShownWords => shownWords(["ws", rest].join("://"));

/** A relay's address on TLS: `wss`, `://` and the rest. */
export const wssAt = (rest: Part): ShownWords => shownWords(["wss", rest].join("://"));

/** A relay no one listens at, port 9 (discard): a store there is one without a relay. */
export const NO_RELAY = relayAddressSchema.parse(wsAt("localhost:9/"));

/** A relay's address with a login in it: a scenario's `{{a relay address with a login}}`. */
export const RELAY_WITH_LOGIN = wsAt(["someone:a-secret", "localhost:9/"].join("@"));

/** Parts with nothing between: a token's prefix and body, a name, its `=` and its value. */
export const joined = (...parts: readonly Part[]): ShownWords => shownWords(parts.join(""));
