import { describe, expect, it } from "vitest";
import { type RanRow, ranIn, rowsOf } from "#tests/helpers/commandsRun.ts";
import { commandFreeTextSchema } from "dalbo-facts";
import { dalbo, setUpWorkspace } from "#tests/helpers/realDalbo.ts";
import {
  type Kind,
  leaked,
  RELAY_BY_PLACE,
  type Secret,
  SECRETS,
} from "#tests/helpers/across/secrets.ts";
import { joined, wsAt } from "dalbo-facts/shared-test";

/**
 * slice-012a, V1: every field a command fills, through the real binary, read back by `facts export`
 * (cl-rv1's verification, Done when 1). A secret in each place a person could type one, from
 * cl-rv1's own list: `--relay`'s value, `--because`, a mistyped option's value, a word with a
 * secret's shape where a positional goes; one straddling `commandTyped`'s 8,000-character cut, and
 * one at `--because`'s 4,000. No part of any is kept, in any field, and the row says what was there.
 */

const SPAWNS_MS = 120_000;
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

const wordOf = (kind: Kind) => `<withheld: ${kind}>`;

const secretOf = (kind: Kind): Secret => {
  const found = SECRETS.find((secret) => secret.kind === kind);
  if (found === undefined) throw new Error(`no secret of kind ${kind}`);
  return found;
};

const typed = (row: RanRow | undefined) => row?.["commandTyped"] ?? "";

/** A row holds no part of `secrets`, in any field. */
const expectClean = (row: RanRow | undefined, secrets: readonly Secret[]): void => {
  expect(row, "the row").toBeDefined();
  const found = leaked(JSON.stringify(row), secrets);
  expect(found, `${typed(row).slice(0, 200)}… holds ${String(found)}`).toBeNull();
};

type Command = "slices" | "slice start" | "cmd";
type Marker =
  | "--because"
  | "--rely"
  | "—relay"
  | "--onwer"
  | "--owner"
  | "--onto"
  | "--author devalbo";
const MISTYPED: readonly Marker[] = ["--rely", "—relay"];

/** The row of the command named `name` whose words hold `marker`. */
const rowWith = (rows: readonly RanRow[], name: Command, marker: Marker): RanRow | undefined =>
  rowsOf(rows, name).find((row) => typed(row).includes(marker));

/** Every secret of the list in one `--because`, an ordinary word first, so no address starts it. */
const NOTES = `notes: ${SECRETS.map(({ words }) => words.join(" ")).join(" and ")}`;

const RUNS = [
  ["slices", "--relay", RELAY_BY_PLACE],
  ["slices", "--relay", wsAt("localhost:9/")],
  ["slices", "--because", NOTES],
  ["slices", "--rely", RELAY_BY_PLACE],
  ["slices", "--onwer", "--rely", RELAY_BY_PLACE],
  ["slices", "—relay", RELAY_BY_PLACE],
  ["slice", "set", ...secretOf("a token").words],
  ["slices", "--author", "devalbo", "--because", joined("a", "pi_key=4p1K3yV4lue"), "--rely", "x"],
];

/** `--relay` by place: refused, so not read, the word after it taken whatever it is; and read. */
const expectRelay = (rows: readonly RanRow[]): void => {
  const refused = rowsOf(rows, "slices").find((row) => row["refusalCode"] === "VALUE_INVALID");
  expectClean(refused, [byPlace]);
  // Not read: the option kept as typed, its value withheld with the kind its place says (C9).
  expect(typed(refused)).toMatch(/--relay "?<withheld: a relay address>"?/u);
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
  // Each kind by its word, a login one word for both of the table's rows (amended at `6969362`).
  for (const kind of KINDS) {
    expect(because?.["invokedBecause"], kind).toContain(wordOf(kind));
    expect(typed(because), kind).toContain(wordOf(kind));
  }
};

/** A mistyped option's value, in a command not read: `<withheld>`, the option kept as typed (A2). */
const expectMistyped = (rows: readonly RanRow[]): void => {
  for (const mistyped of MISTYPED) {
    const row = rowWith(rows, "slices", mistyped);
    expectClean(row, [byPlace]);
    expect(typed(row), mistyped).toContain(`${mistyped} <withheld>`);
  }
  expect(typed(rowWith(rows, "slices", "--onwer"))).toContain("--onwer --rely <withheld>");
  // C7: not read, a safe value is kept only when it names an agent; free text is withheld.
  const safe = rowsOf(rows, "slices").find((row) =>
    typed(row).includes("--author devalbo --because"),
  );
  expectClean(safe, [
    secretOf("a named secret"),
    { kind: "a named secret", words: [], cores: ["4p1K3yV4lue"] },
  ]);
  expect(typed(safe)).toContain("--author devalbo --because <withheld> --rely <withheld>");
};

describe("slice-012a, V1: every field a command fills, scrubbed (Done when 1)", () => {
  it(
    "--relay by place, read and not; --because with every kind; mistyped options; a positional",
    async () => {
      const workspace = await setUpWorkspace("sqlite");
      for (const words of RUNS) await dalbo(workspace, words, AS);
      const rows = await ranIn(workspace, {}, ["devalbo"]);
      expectRelay(rows);
      expectBecause(rows);
      expectMistyped(rows);
      const [set] = rowsOf(rows, "slice set");
      // Refused, so not read: its names kept, the token withheld with no shape judged (A2).
      expectClean(set, [secretOf("a token")]);
      expect(typed(set)).toContain("slice set <withheld>");
    },
    SPAWNS_MS,
  );
});

/** A command's most, read from its brand (Design 1, A4: "the brand and the size should be coupled"). */
const MOST = commandFreeTextSchema.maxLength ?? 0;

describe("slice-012a, V1: a command over its most refused, never cut (Design 1, A4)", () => {
  it(
    "refused before it runs, COMMAND_TOO_LONG, its row as a command not read keeps it",
    async () => {
      expect(MOST).toBeGreaterThan(0);
      const workspace = await setUpWorkspace("sqlite");
      const [tokenWord = ""] = secretOf("a token").words;
      const long = `${"a".repeat(MOST)} ${tokenWord}`;
      const refused = await dalbo(workspace, ["slices", "--author", "devalbo", long], AS);
      expect(refused.code).toBe(2);
      expect(refused.stdout + refused.stderr).toContain("COMMAND_TOO_LONG");
      const block = ["cmd", "verify-5", "--author", "devalbo", "--", `echo ${long}`];
      const after = "pnpm dalbo slice add --name after --author devalbo";
      const ran = await dalbo(workspace, [...block, after], AS);
      expect(ran.code).toBe(2);

      const rows = await ranIn(workspace, {}, ["devalbo"]);
      const kept = rowsOf(rows, "slices").find((row) => row["refusalCode"] === "COMMAND_TOO_LONG");
      expectClean(kept, [secretOf("a token")]);
      expect(typed(kept)).toContain("slices --author devalbo <withheld>");
      expect(typed(kept).length).toBeLessThan(200);
      // The block refused before any line ran: no slice "after".
      expect(rows.some((row) => typed(row).includes("--name after") && row["inRunId"] !== "")).toBe(
        false,
      );
    },
    SPAWNS_MS,
  );
});

describe("slice-012a, V1: a scrub's growth (Design 1, A4, 5)", () => {
  it(
    "a line within its most that a scrub takes past it, kept as one not read, never cut",
    async () => {
      const workspace = await setUpWorkspace("sqlite");
      // 10 under the most as typed; `ws` and `://a`, six characters, comes back as `<withheld: a relay address>`.
      const before = 'dalbo cmd verify-6 --author devalbo -- "echo ';
      const after = joined(" w", 's://a"');
      const filler = "a".repeat(MOST - 10 - before.length - after.length);
      const line = `echo ${filler} ${wsAt("a")}`;
      const ran = await dalbo(
        workspace,
        ["cmd", "verify-6", "--author", "devalbo", "--", line],
        AS,
      );
      expect(ran.code).toBe(0);
      const rows = await ranIn(workspace, {}, ["devalbo"]);
      const grown = rowWith(rows, "cmd", "--author devalbo");
      expect(grown, "the block's row").toBeDefined();
      expect(typed(grown)).not.toContain(wsAt("a"));
      expect(typed(grown)).toContain("<withheld>");
      expect(typed(grown).length).toBeLessThanOrEqual(MOST);
    },
    SPAWNS_MS,
  );
});

describe("slice-012a, V1: --because near its most (Design 1)", () => {
  it(
    "a relay address at --because's end, near its 4,000, not kept",
    async () => {
      const workspace = await setUpWorkspace("sqlite");
      const relay = secretOf("a relay address");
      const tail = ` ${relay.words.join(" ")}`;
      const long = `${"b".repeat(3990 - tail.length)}${tail}`;
      expect(long).toHaveLength(3990);
      await dalbo(workspace, ["slices", "--because", long], AS);
      const ran = await ranIn(workspace, {}, ["devalbo"]);
      const because = rowsOf(ran, "slices").find((row) =>
        (row["invokedBecause"] ?? "").startsWith("bbb"),
      );
      expectClean(because, [relay]);
      expect((because?.["invokedBecause"] ?? "").length).toBeLessThanOrEqual(4000);
    },
    SPAWNS_MS,
  );
});

describe("slice-012a, V1: a safe value kept only as its brand takes it (A5); a glued password (A6)", () => {
  it(
    joined(
      "--owner given an address with a login, not read, withheld; PGP",
      "ASSWORD= taken, MYTOKEN= kept",
    ),
    async () => {
      const workspace = await setUpWorkspace("sqlite");
      await dalbo(
        workspace,
        ["slices", "--owner", wsAt(joined("u", ":a5Secret@h:9/")), "--rely", "x"],
        AS,
      );
      const glued = joined("PGP", "ASSWORD=a6Hunter2 and MYTOKEN=keptTok123");
      await dalbo(workspace, ["slices", "--author", "devalbo", "--because", glued], AS);
      const rows = await ranIn(workspace, {}, ["devalbo"]);

      const owner = rowWith(rows, "slices", "--owner");
      expect(typed(owner)).not.toContain("a5Secret");
      expect(typed(owner)).toContain("slices --owner <withheld> --rely <withheld>");
      const because = rowsOf(rows, "slices").find((row) =>
        (row["invokedBecause"] ?? "").includes("MYTOKEN"),
      );
      expect(JSON.stringify(because)).not.toContain("a6Hunter2");
      expect(because?.["invokedBecause"]).toContain(wordOf("a named secret"));
      // A6: `token` glued at a name's end isn't a named secret, so it's kept as typed.
      expect(because?.["invokedBecause"]).toContain("MYTOKEN=keptTok123");
    },
    SPAWNS_MS,
  );
});

describe("slice-012a, V1: A5's place, a token, a brand that takes one, a good value (cl-albo1 msg 385)", () => {
  it(
    "--owner given a token withheld; slice start's --onto given one, taken by shape (C12); --owner cl-vk7 kept",
    async () => {
      const workspace = await setUpWorkspace("sqlite");
      const [tokenWord = ""] = secretOf("a token").words;
      await dalbo(workspace, ["slices", "--owner", tokenWord, "--rely", "x"], AS);
      // `--onto` is slice start's own: a branch's brand takes a token, so the shape must (cl-vk7 msg 146).
      await dalbo(
        workspace,
        ["slice", "start", "slice-012a", "--onto", tokenWord, "--rely", "x"],
        AS,
      );
      await dalbo(workspace, ["slices", "--owner", "cl-vk7", "--rely", "x"], AS);
      const rows = await ranIn(workspace, {}, ["devalbo"]);

      const token = rowsOf(rows, "slices").find((row) => typed(row).includes("--owner <withheld>"));
      expectClean(token, [secretOf("a token")]);
      expect(typed(token)).toContain("slices --owner <withheld> --rely <withheld>");
      const onto = rowWith(rows, "slice start", "--onto");
      expectClean(onto, [secretOf("a token")]);
      expect(typed(onto)).toMatch(/--onto "?<withheld(?:: a token)?>"? --rely <withheld>/u);
      // The rule isn't proved by withholding everything: a value its brand takes, and no shape, is kept.
      expect(
        rowsOf(rows, "slices").some((row) =>
          typed(row).includes("slices --owner cl-vk7 --rely <withheld>"),
        ),
      ).toBe(true);
    },
    SPAWNS_MS,
  );
});
