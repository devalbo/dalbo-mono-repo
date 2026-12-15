import { describe, expect, it } from "vitest";
import { type RanRow, ranIn, rowsOf } from "../../helpers/commandsRun.ts";
import { dalbo, setUpWorkspace } from "../../helpers/realDalbo.ts";
import { type Kind, leaked, RELAY_BY_PLACE, type Secret, SECRETS } from "../../property/secrets.ts";

/**
 * slice-012a, V1: every field a command fills, through the real binary, read back by `facts export`
 * (cl-rv1's verification, Done when 1). A secret in each place a person could type one, from
 * cl-rv1's own list: `--relay`'s value, `--because`, a mistyped option's value, a word with a
 * secret's shape where a positional goes; one straddling `commandTyped`'s 8,000-character cut, and
 * one at `--because`'s 4,000. No part of any is kept, in any field, and the row says what was there.
 */

const SPAWNS_MS = 180_000;
const AS = { DALBO_AUTHOR: "devalbo" } as const;

const byPlace: Secret = {
  kind: "a relay address",
  words: [RELAY_BY_PLACE],
  cores: [RELAY_BY_PLACE],
};

const KINDS: readonly Kind[] = [
  "a relay address",
  "a login",
  "a private key",
  "a token",
  "a named secret",
];

const wordOf = (kind: Kind): string => `***redacted: ${kind}***`;

const secretOf = (kind: Kind): Secret => {
  const found = SECRETS.find((secret) => secret.kind === kind);
  if (found === undefined) throw new Error(`no secret of kind ${kind}`);
  return found;
};

const typed = (row: RanRow | undefined): string => row?.["commandTyped"] ?? "";

/** A row holds no part of `secrets`, in any field. */
const expectClean = (row: RanRow | undefined, secrets: readonly Secret[]): void => {
  expect(row, "the row").toBeDefined();
  const found = leaked(JSON.stringify(row), secrets);
  expect(found, `${typed(row).slice(0, 200)}… holds ${String(found)}`).toBeNull();
};

/** The row of the command named `name` whose words hold `marker`. */
const rowWith = (rows: readonly RanRow[], name: string, marker: string): RanRow | undefined =>
  rowsOf(rows, name).find((row) => typed(row).includes(marker));

/** Every secret of the list in one `--because`, an ordinary word first, so no address starts it. */
const NOTES = `notes: ${SECRETS.map(({ words }) => words.join(" ")).join(" and ")}`;

const RUNS: readonly (readonly string[])[] = [
  ["slices", "--relay", RELAY_BY_PLACE],
  ["slices", "--relay", "ws://localhost:9/"],
  ["slices", "--because", NOTES],
  ["slices", "--rely", RELAY_BY_PLACE],
  ["slices", "--onwer", "--rely", RELAY_BY_PLACE],
  ["slices", "—relay", RELAY_BY_PLACE],
  ["slice", "set", ...secretOf("a token").words],
];

/** `--relay` by place: refused, so not read, the word after it taken whatever it is; and read. */
const expectRelay = (rows: readonly RanRow[]): void => {
  const refused = rowsOf(rows, "slices").find((row) => row["refusalCode"] === "VALUE_INVALID");
  expectClean(refused, [byPlace]);
  expect(typed(refused)).toContain(wordOf("a relay address"));
  const read = rowsOf(rows, "slices").find(
    (row) => row["refusalCode"] === "" && typed(row).includes("--relay"),
  );
  expect(JSON.stringify(read)).not.toContain("localhost:9");
  expect(typed(read)).toContain(wordOf("a relay address"));
  expect(read?.["resolvedToCommand"]).toContain(wordOf("a relay address"));
};

/** Every kind in `--because`: taken from `invokedBecause` and from the words, each named. */
const expectBecause = (rows: readonly RanRow[]): void => {
  const because = rowWith(rows, "slices", "--because");
  expectClean(because, SECRETS);
  // A login named by its kind's first words: the table's rows say "a login in an address" and "a login
  // with no scheme", and the word may give either (Design 1 gives only the relay address's).
  for (const kind of KINDS) {
    const named = kind === "a login" ? "***redacted: a login" : wordOf(kind);
    expect(because?.["invokedBecause"], kind).toContain(named);
    expect(typed(because), kind).toContain(named);
  }
};

/** A mistyped option's value, with no shape: `***redacted***`, the option kept as typed. */
const expectMistyped = (rows: readonly RanRow[]): void => {
  for (const mistyped of ["--rely", "—relay"]) {
    const row = rowWith(rows, "slices", mistyped);
    expectClean(row, [byPlace]);
    expect(typed(row), mistyped).toContain(`${mistyped} ***redacted***`);
  }
  expect(typed(rowWith(rows, "slices", "--onwer"))).toContain("--onwer --rely ***redacted***");
};

describe("slice-012a, V1: every field a command fills, scrubbed (Done when 1)", () => {
  it(
    "--relay by place, read and not; --because with every kind; mistyped options; a positional",
    async () => {
      const workspace = await setUpWorkspace("sqlite");
      for (const words of RUNS) await dalbo(workspace, words, AS);
      const rows = await ranIn(workspace);
      expectRelay(rows);
      expectBecause(rows);
      expectMistyped(rows);
      const [set] = rowsOf(rows, "slice set");
      expectClean(set, [secretOf("a token")]);
      expect(typed(set)).toContain(wordOf("a token"));
    },
    SPAWNS_MS,
  );

  it(
    "a secret straddling commandTyped's 8,000 cut, and one at --because's 4,000, neither kept",
    async () => {
      const workspace = await setUpWorkspace("sqlite");
      const token = secretOf("a token");
      const [tokenWord = ""] = token.words;
      // `dalbo slices --owner ` and the filler, so the token starts 10 characters before the cut.
      const filler = "a".repeat(8000 - "dalbo slices --owner ".length - 10 - 1);
      await dalbo(workspace, ["slices", "--owner", filler, tokenWord], AS);
      const relay = secretOf("a relay address");
      const tail = ` ${relay.words.join(" ")}`;
      const long = `${"b".repeat(3990 - tail.length)}${tail}`;
      expect(long).toHaveLength(3990);
      await dalbo(workspace, ["slices", "--because", long], AS);

      const rows = await ranIn(workspace);
      const cut = rowWith(rows, "slices", "--owner");
      expectClean(cut, [token]);
      // Cut first, only the token's first 10 characters would be kept: none of them is.
      expect(typed(cut)).not.toContain(tokenWord.slice(0, 10));
      expect(typed(cut).length).toBeLessThanOrEqual(8000);
      const because = rowsOf(rows, "slices").find((row) =>
        (row["invokedBecause"] ?? "").startsWith("bbb"),
      );
      expectClean(because, [relay]);
      expect((because?.["invokedBecause"] ?? "").length).toBeLessThanOrEqual(4000);
    },
    SPAWNS_MS,
  );
});
