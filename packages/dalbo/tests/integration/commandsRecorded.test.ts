import { describe, expect, it } from "vitest";
import { codeOf, commandsIn, type RanRow, ranIn, rowsOf } from "../helpers/commandsRun.ts";
import { dalbo, freshWorkspace, setUpWorkspace, setUpWorkspaceIn } from "../helpers/realDalbo.ts";

/**
 * slice-013a's recording, through the real binary on real stores (cl-rv1's verification of
 * slice-013a, R1 to R4, and R8): what's kept is read back through `facts export`, as anyone outside
 * dalbo would read it. Each but R8 expected to fail until slice-013a's code is there.
 */

const SPAWNS_MS = 180_000;
const AS = { DALBO_AUTHOR: "devalbo" } as const;

/** What each command is given so it ends at once: the relay's port refused, rather than served. */
const ENDING: Readonly<Record<string, readonly string[]>> = { relay: ["--port", "not-a-port"] };

/** The fields every row has, whatever the command (the data page, `commandRan`). */
const FILLED = [
  "id",
  "author",
  "commandName",
  "commandTyped",
  "handledBy",
  "commandOutcome",
  "durationMs",
  "startedAt",
  "dalboVersion",
  "machineName",
] as const;

const expectWhole = (row: RanRow): void => {
  for (const field of FILLED) expect(row[field], `${field} in ${JSON.stringify(row)}`).not.toBe("");
  expect(row["handledBy"]).toBe("dalbo");
  expect(["done", "refused", "failed"]).toContain(row["commandOutcome"]);
  expect(row["durationMs"]).toMatch(/^\d+$/u);
  expect(row["startedAt"]).toMatch(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/u);
  // A command dalbo runs carries no tokens: a turn's are counted on its workSpent (the data page).
  expect(row["tokensIn"] ?? "").toBe("");
};

describe("R1: every command dalbo has, reads too, kept as it ends (Done when 1; Design 1, 2)", () => {
  it.fails(
    "each command help names, run once, has a commandRan, every field filled or none",
    async () => {
      const workspace = await setUpWorkspace("sqlite");
      const help = await dalbo(workspace, ["help"]);
      const commands = commandsIn(help.stdout);
      expect(commands).toContain("slices");
      for (const name of commands) {
        await dalbo(workspace, [...name.split(" "), ...(ENDING[name] ?? [])], AS);
      }
      const rows = await ranIn(workspace);
      for (const name of commands) {
        const kept = rowsOf(rows, name);
        expect(kept, `${name}'s commandRan`).toHaveLength(1);
        for (const row of kept) expectWhole(row);
      }
    },
    SPAWNS_MS,
  );
});

describe("R2: how it ended, and the refusal's code (Design 2)", () => {
  it.fails(
    "a read done, a write refused with the code it printed, each signed by who ran it",
    async () => {
      const workspace = await setUpWorkspace("sqlite");
      expect(await dalbo(workspace, ["slices"], { DALBO_AUTHOR: "cl-vk7" })).toMatchObject({
        code: 0,
      });
      const set = await dalbo(workspace, ["slice", "set", "slice-404", "--state", "building"], AS);
      expect(set.code).toBe(2);
      const rows = await ranIn(workspace);
      expect(rowsOf(rows, "slices")).toMatchObject([
        { author: "cl-vk7", commandOutcome: "done", refusalCode: "" },
      ]);
      expect(rowsOf(rows, "slice set")).toMatchObject([
        { author: "devalbo", commandOutcome: "refused", refusalCode: codeOf(set.stdout) },
      ]);
      const [typed] = rowsOf(rows, "slice set");
      expect(typed?.["commandTyped"]).toContain("slice set slice-404 --state building");
      expect(typed?.["resolvedToCommand"]).toContain("--state building");
    },
    SPAWNS_MS,
  );
});

describe("R3: --because and --prompted-by, on every command (Done when 3; Design 4)", () => {
  it.fails(
    "kept on a read and on a write, what each prints unchanged",
    async () => {
      const workspace = await setUpWorkspace("sqlite");
      const plain = await dalbo(workspace, ["slices"], AS);
      const [first] = await ranIn(workspace);
      const asked = first?.["id"] ?? "";
      const why = ["--because", "to see what's open", "--prompted-by", asked];
      const read = await dalbo(workspace, ["slices", ...why], AS);
      expect(read).toMatchObject({ code: plain.code, stdout: plain.stdout });
      const write = await dalbo(workspace, ["slice", "add", "--name", "one", ...why], AS);
      expect(write.code).toBe(0);
      const rows = await ranIn(workspace);
      const said = { invokedBecause: "to see what's open", promptedBySlikId: asked };
      expect(rowsOf(rows, "slices").at(-1)).toMatchObject(said);
      expect(rowsOf(rows, "slice add")).toMatchObject([said]);
    },
    SPAWNS_MS,
  );
});

describe("R4: a command that can't reach the store, kept and written later (Done when 4; 7, 9)", () => {
  it.fails(
    "refused in a folder not set up, then written in, oldest first, once the store is set up",
    async () => {
      const workspace = await freshWorkspace();
      const refused = await dalbo(workspace, ["slices"], AS);
      expect(codeOf(refused.stdout)).toBe("STORE_NOT_SET_UP");
      await setUpWorkspaceIn(workspace, "sqlite");
      await dalbo(workspace, ["slices"], AS);
      const rows = await ranIn(workspace);
      const slices = rowsOf(rows, "slices");
      expect(slices).toMatchObject([
        { commandOutcome: "refused", refusalCode: "STORE_NOT_SET_UP" },
        { commandOutcome: "done" },
      ]);
      const [init] = rowsOf(rows, "init");
      expect(slices[0]?.["startedAt"] ?? "").toBeTruthy();
      expect((slices[0]?.["startedAt"] ?? "") < (init?.["startedAt"] ?? "")).toBe(true);
      expect(await ranIn(workspace)).toHaveLength(rows.length + 1);
    },
    SPAWNS_MS,
  );
});

// Holds today, where nothing is recorded: it's there so recording can't break it unseen.
describe("R8: a store of the pair run alone leaves the pair level (cl-rv1's hole H2)", () => {
  it(
    "DALBO_STORE=sqlite slices, then the pair's slices, not refused as differing",
    async () => {
      const workspace = await setUpWorkspace("parity");
      expect(await dalbo(workspace, ["slices"], { ...AS, DALBO_STORE: "sqlite" })).toMatchObject({
        code: 0,
      });
      const pair = await dalbo(workspace, ["slices"], AS);
      expect(codeOf(pair.stdout)).toBeNull();
      expect(pair.code).toBe(0);
    },
    SPAWNS_MS,
  );
});
