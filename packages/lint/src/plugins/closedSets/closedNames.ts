/** From bfg-mono-repo's packages/testing/game-testing/src/closedNames.ts at 7ce6e0de0. */
/**
 * Field names and what they always mean (docs/design-notes/closed-set-checks.md): the one list the
 * closed-set walk (looseLeaves.ts) and the closed-set lint rules (bfg-core's
 * scripts/lint/closedSetsPlugin.ts) both read, so neither keeps its own. Imports nothing, so the
 * lint plugin can load it directly.
 */

/**
 * What a field's name says about its value:
 *
 * - "closed": a closed set or a brand, never free text: a brand, an enum or a literal;
 * - "prose": free text by design, typed `FreeText`, never a bare `string`;
 * - "numeric": a log place, version or seq, or another branded number, never a bare `number`;
 * - "open": nothing, from the name alone.
 */
type NameTier = "closed" | "prose" | "numeric" | "open";

/** Names that always mean a closed set (besides any camelCase `…Id`). */
const CLOSED = new Set<string>([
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
const PROSE = new Set<string>(["label", "reason", "why"]);

/**
 * Names that are a place, a version or a seq. Not `at`, `from`, `after` or `place`: common words,
 * mostly an index or a range there (a survey of platform/, 2026-10-23: 9 of their 11 uses).
 */
const NUMERIC = new Set<string>(["n", "seq", "version"]);

/** A camelCase id's name: `profileId`, `roomId`, `gameId`. */
const CAMEL_ID = /[a-z]Id$/u;

/** What `name` says about its field's value. */
const tierOfName = (name: string): NameTier => {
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
