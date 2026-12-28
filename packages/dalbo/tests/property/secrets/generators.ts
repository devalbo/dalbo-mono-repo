import { type ShownWords, shownWords, type shownWordsSchema } from "dalbo-brands";
import type { Random } from "dalbo-vitest-preset";
import type { z } from "zod";
import { joined } from "dalbo-facts/shared-test";
import { type PlainText, plainTextSchema, type SecretKind } from "#src/secrets/shapes.ts";

/**
 * Secrets made from each shape's grammar (slice-022c, Design 1; item 121), for slice-012a's table:
 * each kind's parts joined as it runs, never written whole, so the scrubber sees them and a host's
 * scanner doesn't (Design 2). A value made at, below or above a length threshold says which it is:
 * below, the shape rightly doesn't take it, a near-miss, not a leak.
 */

/** What a generator made: the text, and the part of it that must never be kept, or null for a near-miss. */
interface Made {
  readonly text: PlainText;
  readonly secret: PlainText | null;
  /** Which shape and side of its threshold made it, for a failure's words. */
  readonly made: ShownWords;
}

type Text = z.input<typeof plainTextSchema>;
/** How many characters: a whole number, as a draw is. */
type Length = ReturnType<Random["below"]>;

const madeOf = (text: Text, secret: Text | null, made: z.input<typeof shownWordsSchema>): Made => ({
  text: plainTextSchema.parse(text),
  secret: secret === null ? null : plainTextSchema.parse(secret),
  made: shownWords(made),
});

const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWER = "abcdefghijklmnopqrstuvwxyz";
const DIGITS = "0123456789";
const ALNUM = `${UPPER}${LOWER}${DIGITS}`;

/** `length` characters of `charset`, picked by `random`. */
const charsOf = (random: Random, charset: Text, length: Length): PlainText =>
  plainTextSchema.parse(
    Array.from({ length }, () => charset[random.below(charset.length)] ?? "").join(""),
  );

const pick = <T>(random: Random, from: readonly T[]): T => {
  const chosen = from[random.below(from.length)];
  if (chosen === undefined) throw new Error("pick from none");
  return chosen;
};

/** A body of `charset` at, below or above `least`: a secret at or above it, a near-miss below. */
const sized = (
  random: Random,
  prefix: Text,
  charset: Text,
  least: Length,
  made: z.input<typeof shownWordsSchema>,
): Made => {
  const side = random.below(3);
  const body = charsOf(random, charset, least - 1 + side);
  const text = `${prefix}${body}`;
  return madeOf(text, side === 0 ? null : text, `${made}, ${String(least - 1 + side)} long`);
};

/** Each token's prefix and body (slice-012a's TOKENS), its parts joined here. */
const TOKEN_SHAPES: readonly ((random: Random) => Made)[] = [
  (random) =>
    sized(random, `gh${pick(random, ["p", "o", "u", "s", "r"])}_`, ALNUM, 20, "a GitHub token"),
  (random) =>
    sized(random, ["github", "pat", ""].join("_"), `${ALNUM}_`, 20, "a GitHub fine-grained token"),
  (random) => {
    const side = random.below(2);
    const text = `${pick(random, ["AK", "AS"])}IA${charsOf(random, `${UPPER}${DIGITS}`, 15 + side)}`;
    return madeOf(text, side === 0 ? null : text, `an AWS key id, ${String(15 + side)} long`);
  },
  (random) =>
    sized(
      random,
      `xox${pick(random, ["a", "b", "p", "r", "s"])}-`,
      `${ALNUM}-`,
      10,
      "a Slack token",
    ),
  (random) => sized(random, ["sk", "ant", ""].join("-"), `${ALNUM}_-`, 10, "an Anthropic key"),
  (random) =>
    sized(
      random,
      `sk-${pick(random, ["proj", "svcacct", "admin"])}-`,
      `${ALNUM}_-`,
      10,
      "an OpenAI key",
    ),
  (random) => sized(random, "sk-", ALNUM, 32, "a bare sk- key"),
  (random) => sized(random, ["npm", ""].join("_"), ALNUM, 20, "an npm token"),
  (random) => {
    const part = () => `eyJ${charsOf(random, `${ALNUM}_-`, 4 + random.below(20))}`;
    const text = `${part()}.${part()}.${charsOf(random, `${ALNUM}_-`, random.below(30))}`;
    return madeOf(text, text, "a JWT");
  },
  (random) => {
    const token = charsOf(random, `${ALNUM}._-`, 8 + random.below(40));
    return madeOf(joined("Bearer ", token), token, "a token after Bearer");
  },
];

const HOSTS = ["relay.example.net", "localhost", "127.0.0.1", "sync.test"];

/** A relay's address: `ws` or `wss`, a host, a port and a path or none. */
const relay = (random: Random): Made => {
  const port = random.below(2) === 0 ? "" : `:${String(1024 + random.below(60_000))}`;
  const path = random.below(2) === 0 ? "/" : `/${charsOf(random, LOWER, 1 + random.below(8))}`;
  const text = `${pick(random, ["ws", "wss"])}://${pick(random, HOSTS)}${port}${path}`;
  return madeOf(text, text, "a relay address");
};

/** A password, its awkward characters URL-encoded as a person pastes them. */
const password = (random: Random): PlainText =>
  plainTextSchema.parse(
    Array.from({ length: 6 + random.below(10) }, () =>
      random.below(5) === 0
        ? pick(random, ["%40", "%3A", "%2F", "%25"])
        : charsOf(random, ALNUM, 1),
    ).join(""),
  );

/** A login: in an address with a scheme, or a user, a password and a host with none. */
const login = (random: Random): Made => {
  const user = charsOf(random, LOWER, 3 + random.below(6));
  const secret = password(random);
  const host = pick(random, ["git.example.com", "db.local:5432", "build.example.com"]);
  const schemed = random.below(2) === 0;
  const text = schemed
    ? `${pick(random, ["https", "postgres", "ssh", "ftp"])}://${user}:${secret}@${host}/x`
    : joined(user, ":", secret, "@", host);
  return madeOf(text, secret, schemed ? "a login with a scheme" : "a login with none");
};

/** A private key: its BEGIN and END lines for RSA, EC or OPENSSH, its body across words or lines. */
const key = (random: Random): Made => {
  const type = pick(random, ["RSA ", "EC ", "OPENSSH ", ""]);
  const body = Array.from({ length: 1 + random.below(4) }, () =>
    charsOf(random, `${ALNUM}+/`, 8 + random.below(30)),
  ).join(pick(random, [" ", "\n"]));
  const dashes = "-".repeat(5);
  const text = `${dashes}BEGIN ${type}PRIVATE KEY${dashes}\n${body}\n${dashes}END ${type}PRIVATE KEY${dashes}`;
  return madeOf(text, body, `a ${type || "bare "}private key`);
};

/** The names a named secret goes by: a word, part of a longer name, or a password glued at its end (A6). */
type Spaced = "password" | "passwd" | "passphrase";
type SecretName = Spaced | "secret" | "token" | "api_key" | "api-key" | "apikey";
const NAMES: readonly SecretName[] = [
  "password",
  "passwd",
  "passphrase",
  "secret",
  "token",
  "api_key",
  "api-key",
  "apikey",
];
const SPACED = new Set<SecretName>(["password", "passwd", "passphrase"]);

/** A named secret: its name, `=` or `:`, and a value bare or quoted, with a space only where its name allows. */
const named = (random: Random): Made => {
  const name = pick(random, NAMES);
  const glued = pick(random, ["", "", "AWS_", "PG", "db."]);
  const full =
    glued === "PG" && SPACED.has(name)
      ? `PG${name.toUpperCase()}`
      : `${glued === "PG" ? "" : glued}${name}`;
  const value = charsOf(random, ALNUM, 8 + random.below(16));
  const quote = pick(random, ["", '"', "'"]);
  const gap = SPACED.has(name) && random.below(2) === 0 ? " " : "";
  const text = `${full}${pick(random, ["=", ":"])}${gap}${quote}${value}${quote}`;
  return madeOf(text, value, `a named secret, ${full}`);
};

/** Every kind's generator, by its word in slice-012a's table. */
const KINDS: Readonly<Record<SecretKind, (random: Random) => Made>> = {
  "a relay address": relay,
  "a login": login,
  "a private key": key,
  "a token": (random) => pick(random, TOKEN_SHAPES)(random),
  "a named secret": named,
};

/** Ordinary words around a secret: none a secret's name, none a shape's start. */
const WORDS = [
  "the",
  "build",
  "ran",
  "for",
  "slice-022c",
  "on",
  "main",
  "and",
  "kept",
  "it",
  "4,000",
];

/** Near-misses: what looks like a secret's neighbourhood and isn't one, each to come through unchanged. */
const NEAR_MISSES: readonly ((random: Random) => Text)[] = [
  (random) => `the ${pick(random, ["password", "token", "secret"])} is ${pick(random, WORDS)}`,
  (random) => `token: ${charsOf(random, ALNUM, 6)}`,
  (random) => `https://${pick(random, ["github.com", "example.com"])}/o/r`,
  () => ["git", "github.com:o/r"].join("@"),
  (random) => `${charsOf(random, LOWER, 5)}@example.com`,
];

export { charsOf, KINDS, type Made, NEAR_MISSES, pick, WORDS };
