import { createHash } from "node:crypto";
import { secretsIn } from "../../../../src/secrets/shapes.ts";
import { withheldAs } from "../../../../src/secrets/withheld.ts";
import { placeholdersIn } from "../../../../src/secrets/withheld.ts";
import { joined } from "../../../helpers/parts.ts";
import { leaked, SECRETS } from "../../../property/secrets/secrets.ts";

/**
 * The secrets the secrets scan's scenarios name (slice-024): never written whole in a feature, each a
 * name the runner fills (slice-022c, Design 2), built from its parts here. A file's text in a
 * scenario is its lines, ` / ` between them, each `{{name}}` in them the secret's line.
 */

const VALUE = "4p1K3yV4lue";
const OTHER = "0th3rK3yV4l";

/** A named secret's line holding `value`. */
const naming = (value: string): string => joined("api_", "key=", value);

/** cl-rv1's list's first of `kind`, its words on one line. */
const firstOf = (kind: string): string =>
  (SECRETS.find((each) => each.kind === kind)?.words ?? []).join(" ");

const BEARER_LINE = SECRETS.find(({ words }) => words[0] === "Bearer")?.words.join(" ") ?? "";

/** Each name a scenario may use, and the line it stands for. */
const LINES: Readonly<Record<string, string>> = {
  "the API key": naming(VALUE),
  "another API key": naming(OTHER),
  "the API key, named as a token": joined("to", "ken=", VALUE),
  "the scrubber's words for a named secret": naming(withheldAs("a named secret")),
  "a private key's first line": joined("-----BEGIN ", "RSA PRIVATE ", "KEY-----"),
  "a relay address": firstOf("a relay address"),
  "a login": firstOf("a login"),
  "a private key": firstOf("a private key"),
  "a token": firstOf("a token"),
  "a bearer's token": BEARER_LINE,
};

/** The line a name stands for. */
export const lineOf = (name: string): string => {
  const line = LINES[name];
  if (line === undefined) throw new Error(`no secret is named ${name}`);
  return line;
};

/** What the scrubber takes out of a line judged alone (Design 3, A2). */
export const matchesIn = (line: string): readonly string[] =>
  secretsIn(line, placeholdersIn(line)).map(({ start, end }) => line.slice(start, end));

/** The SHA-256 of `text`, in lower-case hex (A2, 4). */
export const sha256 = (text: string): string => createHash("sha256").update(text).digest("hex");

/** The hash of the one match on a name's line, as a row holds it. */
export const hashOf = (name: string): string => {
  const [match] = matchesIn(lineOf(name));
  if (match === undefined) throw new Error(`${name} isn't a match`);
  return sha256(match);
};

/** Text with each `{{name}}` filled: `'s hash` and `'s hash, first 8` with the hash, else the line. */
export const filled = (text: string): string =>
  text.replaceAll(/\{\{(?<name>[^}]+)\}\}/gu, (_whole, name: string) => {
    const hash = /^(?<of>.+)'s hash(?<first>, first 8)?$/u.exec(name)?.groups;
    if (hash?.["of"] === undefined) return lineOf(name);
    const whole = hashOf(hash["of"]);
    return hash["first"] === undefined ? whole : whole.slice(0, 8);
  });

/** A file's text as a scenario writes it: lines, ` / ` between, `(blank)` one empty, filled; `(empty)` for none. */
export const fileText = (written: string): string =>
  written === "(empty)"
    ? ""
    : `${filled(written)
        .split(" / ")
        .map((line) => (line === "(blank)" ? "" : line))
        .join("\n")}\n`;

/** A file's bytes, `(bytes)` lines made bytes that aren't text, a NUL among them. */
export const fileBytes = (written: string): Uint8Array => {
  const parts = fileText(written)
    .split("\n")
    .map((line) => (line === "(bytes)" ? Buffer.from([0, 255, 254, 200]) : Buffer.from(line)));
  return Buffer.concat(
    parts.flatMap((part, at) => (at === 0 ? [part] : [Buffer.from("\n"), part])),
  );
};

/** Every secret on cl-rv1's list, a file each, `s<n>.md`. */
export const EVERY_SECRET: Readonly<Record<string, string>> = Object.fromEntries(
  SECRETS.map(({ words }, at) => [`s${String(at)}.md`, `${words.join(" ")}\n`]),
);

/** Whether `said` holds any of a secret: the list's, or one the scenarios name. */
export const anySecretIn = (said: string): string | null =>
  leaked(said, SECRETS) ?? [VALUE, OTHER].find((value) => said.includes(value)) ?? null;
