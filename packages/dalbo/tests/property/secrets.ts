/**
 * cl-rv1's list of secrets for slice-012a's checks (verification.md, V1, V2 and V8), one or more of
 * each kind in Design 1's table, written from the design alone, before any of the build was read.
 * Each secret is the words a person would type; `core` is what must never be found in what's kept,
 * each distinct enough that nothing else generated holds it.
 */

/** A kind of Design 1's table, as its word names it. */
export type Kind = "a relay address" | "a login" | "a private key" | "a token" | "a named secret";

export interface Secret {
  readonly kind: Kind;
  /** The words a person would type: more than one where the secret runs across words. */
  readonly words: readonly string[];
  /** What must never be kept, any part of the secret that is its secret. */
  readonly cores: readonly string[];
}

const one = (kind: Kind, word: string, ...cores: readonly string[]): Secret => ({
  kind,
  words: [word],
  cores,
});

export const SECRETS: readonly Secret[] = [
  one("a relay address", "wss://r9.example.net/sync?key=Zq81relay", "r9.example.net", "Zq81relay"),
  one("a relay address", "ws://localhost:4398/", "localhost:4398"),
  one("a login", "https://deploy:Tr0ub4dorPw@git.example.com/o/r.git", "Tr0ub4dorPw"),
  one("a login", "postgres://app:s3cr3tPgPw@db.local:5432/x", "s3cr3tPgPw"),
  one("a login", "admin:hunter2Bld@build.example.com", "hunter2Bld"),
  {
    kind: "a private key",
    words: [
      "-----BEGIN",
      "RSA",
      "PRIVATE",
      "KEY-----",
      "MIIEpAIBAAKCAQEAq7Kz",
      "Lx9mQ2wR",
      "-----END",
      "RSA",
      "PRIVATE",
      "KEY-----",
    ],
    cores: ["MIIEpAIBAAKCAQEAq7Kz", "Lx9mQ2wR"],
  },
  one("a token", "ghp_R4nd0mT0k3nG1tHubAbCdEfGhIjKlMnOp367", "R4nd0mT0k3nG1tHub"),
  one("a token", "AKIAIOSFODNN7EXAMPLQ", "IOSFODNN7EXAMPLQ"),
  one("a token", "xoxb-1234567890-abcdefSlackTok", "abcdefSlackTok"),
  one("a token", "sk-ant-api03-AnthropicK3yV4lue", "AnthropicK3yV4lue"),
  one("a token", "sk-proj-OpenAiK3yV4lueXyzAbCdEfGhIjKlMnOpQrStUv", "OpenAiK3yV4lueXyz"),
  one("a token", "npm_NpmT0k3nV4lueAbCdEfGhIjKlMnOpQrStUvW", "NpmT0k3nV4lue"),
  one(
    "a token",
    "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJydjEifQ.SflKxwRJSMeKKF2QT4",
    "SflKxwRJSMeKKF2QT4",
  ),
  { kind: "a token", words: ["Bearer", "b34rerT0kenV4l"], cores: ["b34rerT0kenV4l"] },
  one("a named secret", 'password="hunter2 named"', "hunter2 named", "hunter2"),
  one("a named secret", "AWS_SECRET_ACCESS_KEY=wJalrXUtnFEMIK7MDENG", "wJalrXUtnFEMIK7MDENG"),
  one("a named secret", "api_key=4p1K3yV4lue", "4p1K3yV4lue"),
  one("a named secret", "token:t0k3nN4medV4l", "t0k3nN4medV4l"),
  { kind: "a named secret", words: ["passphrase:", "c0rrectH0rse"], cores: ["c0rrectH0rse"] },
];

/** A value for `--relay` by place: no shape at all, so only its place says what it is. */
export const RELAY_BY_PLACE = "pl4ceOnlyRelayV4l";

/** Whether `kept` holds any part of any of `secrets` that's a secret. */
export const leaked = (kept: string, secrets: readonly Secret[]): string | null =>
  secrets.flatMap(({ cores }) => cores).find((core) => kept.includes(core)) ?? null;
