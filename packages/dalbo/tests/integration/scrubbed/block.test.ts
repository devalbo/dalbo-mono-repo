import { describe, expect, it } from "vitest";
import { type RanRow, ranIn, rowsOf } from "#tests/helpers/commandsRun.ts";
import { dalbo, setUpWorkspace } from "#tests/helpers/realDalbo.ts";
import { leaked, RELAY_BY_PLACE, type Secret } from "#tests/helpers/across/secrets.ts";
import { secretWith } from "#tests/helpers/across/secretWith.ts";
import { toolArgSchema } from "#src/adapters/ports.ts";
import { exportedRows } from "./exported.ts";
import { joined } from "dalbo-facts/shared-test";

/**
 * slice-012a, V3 and V7, through the real binary, read back by `facts export` (cl-rv1's
 * verification). V3, a block: a dalbo line with a secret, a mistyped one, an echo line with one,
 * then a refused block with a git line holding one and a line with a quote left open; nothing of
 * any kept in `cmd`'s own row, the run's `targetsTyped` or each line's row, the open-quote line
 * `<withheld>` whole, and only what the shape takes gone from the others. No git line runs:
 * the block with one is refused before any line does. V7: a note is kept as its writer wrote it,
 * and the same command's row is scrubbed (Design 2).
 */

const SPAWNS_MS = 120_000;
const AS = { DALBO_AUTHOR: "devalbo" } as const;

const TOKEN = secretWith(
  toolArgSchema.parse(joined("g", "hp_R4nd0mT0k3nG1tHubAbCdEfGhIjKlMnOp367")),
);
const AWS = secretWith(toolArgSchema.parse(joined("A", "KIAIOSFODNN7EXAMPLQ")));
const NAMED = secretWith(toolArgSchema.parse(joined("a", "pi_key=4p1K3yV4lue")));
const BY_PLACE: Secret = {
  kind: "a relay address",
  words: [RELAY_BY_PLACE],
  cores: [RELAY_BY_PLACE],
};
const ALL = [TOKEN, AWS, NAMED, BY_PLACE];

const RUN_LINES = [
  "echo dalbo: run verify-3",
  `echo deploy with ${TOKEN.words.join(" ")} now`,
  `pnpm dalbo slices --author devalbo --because ${NAMED.words.join(" ")}`,
  `dalbo slices --author devalbo --rely ${RELAY_BY_PLACE}`,
];

const REFUSED_LINES = [
  "git push origin main",
  `git commit -m "add ${AWS.words.join(" ")}"`,
  `echo 'open quote ${TOKEN.words.join(" ")}`,
];

const expectClean = (row: RanRow | undefined): void => {
  const what = row?.["commandTyped"] ?? row?.["targetsTyped"] ?? "no row";
  expect(row, what).toBeDefined();
  const found = leaked(JSON.stringify(row), ALL);
  expect(found, `${what} holds ${String(found)}`).toBeNull();
};

const cmdRow = (rows: readonly RanRow[], block: "verify-3 " | "verify-4"): RanRow | undefined =>
  rowsOf(rows, "cmd").find((row) => (row["commandTyped"] ?? "").includes(block));

describe("slice-012a, V3: a block's lines, each judged as its own (Design 1)", () => {
  it(
    "nothing of a secret in cmd's row, the run's targetsTyped or a line's own row",
    async () => {
      const workspace = await setUpWorkspace("sqlite");
      await dalbo(workspace, ["cmd", "verify-3", "--author", "devalbo", "--", ...RUN_LINES], AS);
      const refused = ["cmd", "verify-4", "--author", "devalbo", "--", ...REFUSED_LINES];
      await expect(dalbo(workspace, refused, AS)).resolves.toMatchObject({ code: 2 });
      const rows = await ranIn(workspace, {}, ["devalbo"]);

      const ran = cmdRow(rows, "verify-3 ");
      expectClean(ran);
      // The echo line by shape alone: the token's word in its place, quoted in the line as a word with
      // spaces is (the contract's third), the rest of the line kept.
      expect(ran?.["commandTyped"]).toMatch(/echo deploy with \\?"?<withheld: a token>\\?"? now/u);
      expect(ran?.["commandTyped"]).toContain("--rely <withheld>");
      for (const row of rowsOf(rows, "slices")) expectClean(row);
      const started = await exportedRows(workspace, "runStarted");
      for (const run of started) {
        expectClean(run);
      }

      const stopped = cmdRow(rows, "verify-4");
      expectClean(stopped);
      expect(stopped?.["commandTyped"]).toContain("git push origin main");
      // The commit's message by shape alone: the AWS key taken, the rest of the line kept.
      expect(stopped?.["commandTyped"]).toContain("git commit -m");
      expect(stopped?.["commandTyped"]).toContain("<withheld: a token>");
      expect(stopped?.["commandTyped"]).toContain("<withheld>");
      expect(stopped?.["commandTyped"]).not.toContain("open quote");
    },
    SPAWNS_MS,
  );
});

describe("slice-012a, V7: only the command's record is scrubbed (Design 2)", () => {
  it(
    "a note with a secret's shape kept as written in sliceStateSet, the commandRan of the same command scrubbed",
    async () => {
      const workspace = await setUpWorkspace("sqlite");
      await dalbo(workspace, ["slice", "add", "--name", "one"], AS);
      const note = `rotate ${NAMED.words.join(" ")} soon`;
      const set = ["slice", "set", "slice-001", "--state", "building", "--note", note];
      await expect(dalbo(workspace, set, AS)).resolves.toMatchObject({ code: 0 });

      const states = await exportedRows(workspace, "sliceStateSet");
      const [stateSet] = states.filter((row) => row["sliceState"] === "building");
      expect(stateSet?.["note"]).toBe(note);
      const runs = await ranIn(workspace, {}, ["devalbo"]);
      const [ran] = rowsOf(runs, "slice set");
      expect(leaked(JSON.stringify(ran), [NAMED])).toBeNull();
      expect(ran?.["commandTyped"]).toContain("<withheld: a named secret>");
    },
    SPAWNS_MS,
  );
});
