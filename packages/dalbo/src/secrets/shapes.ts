import { counted, defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";

/**
 * The secrets a command's record is scrubbed of, by their shape (slice-012a, Design 1's table): a
 * kind a row, each with where it starts and where it ends. Pure, web APIs alone, so it runs in a
 * browser. Best effort, and said so: a password typed as a stray word has no shape to know it by,
 * and a word isn't judged by how random it looks, since dalbo's own ids and hashes would be taken.
 */

/**
 * Each kind of secret, as the table names it: the word put in its place says which. A list, so the
 * command catalog's schema can name them (slice-016a, Design 3).
 */
const secretKindSchema = z.enum([
  "a relay address",
  "a login",
  "a private key",
  "a token",
  "a named secret",
]);
export type SecretKind = Inferred<typeof secretKindSchema>;
export const SECRET_KINDS = secretKindSchema.options;

/** Plain text, as the shapes are looked for in it: any there is, an empty one too, since one refused would hide a secret. */
export const plainTextSchema = defaultBranded("PlainText", z.string()).schema();
export type PlainText = Inferred<typeof plainTextSchema>;

const placeInTextSchema = counted(
  "a place in a text, from its start",
  z.number().int().nonnegative(),
);

/** A stretch of a text: where it starts, and where the next character after it is. */
export interface Stretch {
  readonly start: Inferred<typeof placeInTextSchema>;
  readonly end: Inferred<typeof placeInTextSchema>;
}

/** A secret found: where it starts and ends in the text, and its kind. */
export interface Found extends Stretch {
  readonly kind: SecretKind;
}

/** A row of the table: its kind, and the pattern whose match, or whose `secret` group, is the secret. */
interface Shape {
  readonly kind: SecretKind;
  readonly pattern: RegExp;
}

/** What may come before a word a shape starts: the text's start, a space, a quote or `=`. */
const WORD_START = String.raw`(?<=^|[\s"'=])`;

/** An issuer's prefix, or a JWT's form, never inside a longer word. */
const TOKENS = [
  String.raw`gh[pousr]_[A-Za-z0-9]{20,}`,
  String.raw`github_pat_[A-Za-z0-9_]{20,}`,
  String.raw`(?:AKIA|ASIA)[A-Z0-9]{16}`,
  String.raw`xox[abprs]-[A-Za-z0-9-]{10,}`,
  String.raw`sk-ant-[A-Za-z0-9_-]{10,}`,
  // OpenAI's: a project's, a service account's or an admin's prefix says it; a bare `sk-` only when long.
  String.raw`sk-(?:proj|svcacct|admin)-[A-Za-z0-9_-]{10,}`,
  String.raw`sk-[A-Za-z0-9]{32,}`,
  String.raw`npm_[A-Za-z0-9]{20,}`,
  String.raw`eyJ[A-Za-z0-9_-]+\.eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]*`,
].join("|");

/** A name that says a secret follows: a word, a part of a longer name (`AWS_SECRET_ACCESS_KEY`), a password glued at its end (`PGPASSWORD`, A6). */
const NAMED = String.raw`(?<![A-Za-z0-9])(?:[A-Za-z0-9]+[_.-])*(?:[A-Za-z0-9]*(?<spaced>password|passwd|passphrase)|secret|token|api[-_]?key)(?:[_.-][A-Za-z0-9]+)*(?![A-Za-z0-9])`;

/** A named secret's value: to its matching quote when it opens with one, else to a space or quote. */
const NAMED_VALUE = String.raw`(?:"(?<double>[^"]*)"|'(?<single>[^']*)'|(?<bare>[^\s"']+))`;

/**
 * The table, in its order: where two rows match the same text, the first names it (C1). Each ends
 * at the next space, but a key, which ends at its END line, or the text's end when it has none.
 */
const SHAPES: readonly Shape[] = [
  { kind: "a relay address", pattern: /wss?:\/\/\S+/giu },
  {
    // a login in an address: any scheme with a user or password before its `@`
    kind: "a login",
    pattern: /[a-z][a-z0-9+.-]*:\/\/[^\s/?#@]+@\S*/giu,
  },
  {
    // a login with no scheme: `user:password@host`, never git's own address
    kind: "a login",
    pattern: new RegExp(String.raw`${WORD_START}[^\s:/@="']+:[^\s/@"']*@[^\s"']+`, "gu"),
  },
  {
    kind: "a private key",
    pattern:
      /-----BEGIN [A-Z0-9 ]*PRIVATE KEY[A-Z ]*-----[\s\S]*?(?:-----END [A-Z0-9 ]*PRIVATE KEY[A-Z ]*-----|$)/gu,
  },
  {
    kind: "a token",
    pattern: new RegExp(
      String.raw`(?<![A-Za-z0-9_-])(?:${TOKENS})|(?<=\bBearer\s+)(?<secret>[^\s"']+)`,
      "giu",
    ),
  },
  {
    kind: "a named secret",
    pattern: new RegExp(String.raw`${NAMED}["']?[=:](?<gap>[ \t]*)${NAMED_VALUE}`, "giu"),
  },
];

/** Where a match's secret is: its `secret` group, a named secret's value, or the whole match. */
const spanOf = (match: RegExpExecArray, kind: SecretKind): Found | null => {
  const groups = match.groups ?? {};
  if (kind === "a named secret") {
    // A space after `=` or `:` only for password, passwd and passphrase.
    if (groups.gap !== "" && groups.spaced === undefined) return null;
    const value = `${groups.double ?? ""}${groups.single ?? ""}${groups.bare ?? ""}`;
    const quoted = groups.bare === undefined ? 1 : 0;
    const end = match.index + match[0].length - quoted;
    return { start: end - value.length, end, kind };
  }
  const secret = groups.secret;
  if (secret !== undefined) {
    const end = match.index + match[0].length;
    return { start: end - secret.length, end, kind };
  }
  return { start: match.index, end: match.index + match[0].length, kind };
};

/** Whether two spans share a character. */
const overlaps = (one: Stretch, other: Stretch) => one.start < other.end && other.start < one.end;

/**
 * Each secret in `text` by its shape, in order, none overlapping another: where two kinds match the
 * same text, the table's first row of them names it. `kept` spans, the words already put in a
 * secret's place, are never a secret, so scrubbing twice gives what once does.
 */
export const secretsIn = (
  text: z.input<typeof plainTextSchema>,
  kept: readonly Stretch[] = [],
): readonly Found[] => {
  const found: Found[] = [];
  for (const { kind, pattern } of SHAPES) {
    for (const match of text.matchAll(pattern)) {
      const span = spanOf(match, kind);
      if (span === null || span.end === span.start) continue;
      if (found.some((one) => overlaps(one, span))) continue;
      if (kept.some((one) => overlaps(span, one))) continue;
      found.push(span);
    }
  }
  return found.toSorted((one, other) => one.start - other.start);
};
