/** From bfg-mono-repo's packages/testing/game-testing/src/closedNames.ts at 7ce6e0de0. */
/**
 * Field names and what they always mean: the one list the closed-set rules read (closedSetsNames.ts).
 * bfg's own, as it has them, a game's names with them; dalbo's are to be added as they're found.
 */

/**
 * What a field's name says about its value:
 *
 * - "closed": a closed set or a brand, never free text: a brand, an enum or a literal;
 * - "prose": free text by design, typed `FreeText`, never a bare `string`;
 * - "numeric": a place, version or seq, or another branded number, never a bare `number`;
 * - "open": nothing, from the name alone.
 */
type NameTier = "closed" | "prose" | "numeric" | "open";

import type { Name } from "#src/plugins/syntax.ts";

/** Names that always mean a closed set (besides any camelCase `…Id`). */
const CLOSED = new Set<Name>([
  "action",
  "code",
  "command",
  "entry",
  "game",
  "hash",
  "kind",
  "lens",
  "prefix",
  "purpose",
  "room",
  "seat",
  "seen",
  "stage",
  "status",
  "type",
  "variant",
  "writer",
]);

/** Names that are free text by design. */
const PROSE = new Set<Name>(["label", "reason", "why"]);

/**
 * Names that are a place, a version or a seq. Not `at`, `from`, `after` or `place`: common words,
 * mostly an index or a range (bfg's survey of its own, 2026-10-23: 9 of their 11 uses).
 */
const NUMERIC = new Set<Name>(["n", "seq", "version"]);

/** A camelCase id's name: `profileId`, `roomId`, `gameId`. */
const CAMEL_ID = /[a-z]Id$/u;

/** What `name` says about its field's value. */
const tierOfName = (name: Name): NameTier => {
  if (CLOSED.has(name) || CAMEL_ID.test(name)) {
    return "closed";
  }
  if (PROSE.has(name)) {
    return "prose";
  }
  return NUMERIC.has(name) ? "numeric" : "open";
};

export type { NameTier };
export { tierOfName };
