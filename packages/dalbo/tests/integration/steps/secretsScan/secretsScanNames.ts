import { createHash } from "node:crypto";
import type { Inferred } from "dalbo-brands";
import { type FilePath, filePathSchema, type FileText, fileTextSchema } from "dalbo-facts";
import { joined } from "dalbo-facts/shared-test";
import { z } from "zod";
import { type Sha256, sha256Schema } from "#src/facts/export/manifest.ts";
import { type PlainText, plainTextSchema, secretsIn } from "#src/secrets/shapes.ts";
import { placeholdersIn, withheldAs } from "#src/secrets/withheld.ts";
import { leaked, type Secret, SECRETS } from "#tests/helpers/across/secrets.ts";
import { type Said, saidSchema } from "#tests/integration/steps/reading.ts";

/**
 * The secrets the secrets scan's scenarios name (slice-024): never written whole in a feature, each a
 * name the runner fills (slice-022c, Design 2), built from its parts here. A file's text in a
 * scenario is its lines, ` / ` between them, each `{{name}}` in them the secret's line.
 */

const VALUE = plainTextSchema.parse("4p1K3yV4lue");
const OTHER = plainTextSchema.parse("0th3rK3yV4l");

/** A named secret's line holding `value`. */
const naming = (value: PlainText): PlainText =>
  plainTextSchema.parse(joined("api_", "key=", value));

/** cl-rv1's list's first of `kind`, its words on one line. */
const firstOf = (kind: Secret["kind"]): PlainText =>
  plainTextSchema.parse((SECRETS.find((each) => each.kind === kind)?.words ?? []).join(" "));

/** cl-rv1's list's first whose first word is `first`, its words on one line. */
const startingWith = (first: Secret["words"][number]): PlainText =>
  plainTextSchema.parse((SECRETS.find(({ words }) => words[0] === first)?.words ?? []).join(" "));

/** Each name a scenario may use for a secret. */
export const secretNameSchema = z.enum([
  "the API key",
  "another API key",
  "the API key, named as a token",
  "the scrubber's words for a named secret",
  "a private key's first line",
  "a relay address",
  "a login",
  "a private key",
  "a token",
  "a bearer's token",
]);
export type SecretName = Inferred<typeof secretNameSchema>;

/** The line each stands for. */
const LINES: Readonly<Record<SecretName, PlainText>> = {
  "the API key": naming(VALUE),
  "another API key": naming(OTHER),
  "the API key, named as a token": plainTextSchema.parse(joined("to", "ken=", VALUE)),
  "the scrubber's words for a named secret": naming(
    plainTextSchema.parse(withheldAs("a named secret")),
  ),
  "a private key's first line": plainTextSchema.parse(
    joined("-----BEGIN ", "RSA PRIVATE ", "KEY-----"),
  ),
  "a relay address": firstOf("a relay address"),
  "a login": firstOf("a login"),
  "a private key": firstOf("a private key"),
  "a token": firstOf("a token"),
  "a bearer's token": startingWith("Bearer"),
};

/** What the scrubber takes out of a line judged alone (Design 3, A2). */
export const matchesIn = (words: z.input<typeof plainTextSchema>): readonly PlainText[] => {
  const line = plainTextSchema.parse(words);
  return secretsIn(line, placeholdersIn(line)).map(({ start, end }) =>
    plainTextSchema.parse(line.slice(start, end)),
  );
};

/** The SHA-256 of `text`, in lower-case hex (A2, 4). */
export const sha256 = (text: PlainText): Sha256 =>
  sha256Schema.parse(createHash("sha256").update(text).digest("hex"));

/** The hash of the one match on a name's line, as a row holds it. */
export const hashOf = (name: SecretName): Sha256 => {
  const [match] = matchesIn(LINES[name]);
  if (match === undefined) throw new Error(`${name} isn't a match`);
  return sha256(match);
};

/** Text with each `{{name}}` filled: `'s hash` and `'s hash, first 8` with the hash, else the line. */
export const filled = (text: Said): Said => {
  const written = text.replaceAll(/\{\{(?<name>[^}]+)\}\}/gu, (_whole, name: Said) => {
    const hash = /^(?<of>.+)'s hash(?<first>, first 8)?$/u.exec(name)?.groups;
    if (hash?.["of"] === undefined) return LINES[secretNameSchema.parse(name)];
    const whole = hashOf(secretNameSchema.parse(hash["of"]));
    return hash["first"] === undefined ? whole : whole.slice(0, 8);
  });
  return saidSchema.parse(written);
};

/** A file's text as a scenario writes it: lines, ` / ` between, `(blank)` one empty, filled; `(empty)` for none. */
export const fileText = (written: Said): FileText => {
  if (written === "(empty)") return fileTextSchema.parse("");
  const lines = filled(written)
    .split(" / ")
    .map((line) => (line === "(blank)" ? "" : line));
  return fileTextSchema.parse(`${lines.join("\n")}\n`);
};

/** A file's bytes, `(bytes)` lines made bytes that aren't text, a NUL among them. */
export const fileBytes = (written: Said): Uint8Array => {
  const parts = fileText(written)
    .split("\n")
    .map((line) => (line === "(bytes)" ? Buffer.from([0, 255, 254, 200]) : Buffer.from(line)));
  return Buffer.concat(
    parts.flatMap((part, at) => (at === 0 ? [part] : [Buffer.from("\n"), part])),
  );
};

/** Every secret on cl-rv1's list, a file each, `s<n>.md`. */
export const EVERY_SECRET: ReadonlyMap<FilePath, FileText> = new Map(
  SECRETS.map(({ words }, at) => [
    filePathSchema.parse(`s${String(at)}.md`),
    fileTextSchema.parse(`${words.join(" ")}\n`),
  ]),
);

/** Any of a secret that `said` holds: the list's, or one the scenarios name; null for none. */
export const anySecretIn = (said: Said): PlainText | null => {
  const listed = leaked(said, SECRETS);
  if (listed !== null) return plainTextSchema.parse(listed);
  return [VALUE, OTHER].find((value) => said.includes(value)) ?? null;
};
