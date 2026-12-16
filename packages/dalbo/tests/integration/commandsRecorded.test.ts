import { spawn } from "node:child_process";
import { readFile } from "node:fs/promises";
import { createServer } from "node:net";
import { describe, expect, it } from "vitest";
import type { FilePath } from "../../src/adapters/ports.ts";
import {
  codeOf,
  commandsIn,
  gitBlobOf,
  keptAt,
  type RanRow,
  ranIn,
  rowsOf,
  writeIn,
} from "../helpers/commandsRun.ts";
import {
  BIN,
  dalbo,
  freshWorkspace,
  setUpWorkspace,
  setUpWorkspaceIn,
  storeOf,
} from "../helpers/realDalbo.ts";
import { joined, wsAt } from "../helpers/parts.ts";

/**
 * slice-013a's recording, through the real binary on real stores (cl-rv1's verification of
 * slice-013a, R1 to R4, R8 to R12), as settled in the plan's Designs 15 to 25: what's kept is read back through `facts export`, as anyone outside
 * dalbo would read it.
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
  it(
    "each command help names, run once, has a commandRan, every field filled or none",
    async () => {
      const workspace = await setUpWorkspace("sqlite");
      const help = await dalbo(workspace, ["help"]);
      // Once each: `help` names a command with two forms (`slice add`, `slice start`, `facts migrate`) twice.
      const commands = [...new Set(commandsIn(help.stdout))];
      expect(commands).toContain("slices");
      const since = new Date().toISOString();
      for (const name of commands) {
        await dalbo(workspace, [...name.split(" "), ...(ENDING[name] ?? [])], AS);
      }
      // Its own runs alone: the workspace's set-up ran `init` before them.
      const rows = (await ranIn(workspace)).filter(({ startedAt }) => (startedAt ?? "") >= since);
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
  it(
    "a read done, a write refused with the code it printed, each signed by who ran it",
    async () => {
      const workspace = await setUpWorkspace("sqlite");
      expect(await dalbo(workspace, ["slices"], { DALBO_AUTHOR: "cl-vk7" })).toMatchObject({
        code: 0,
      });
      const set = await dalbo(workspace, ["slice", "set", "slice-404", "--state", "building"], AS);
      expect(set.code).toBe(2);
      const rows = await ranIn(workspace, {}, ["cl-vk7", "devalbo"]);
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
  it(
    "kept on a read and on a write, what each prints unchanged",
    async () => {
      const workspace = await setUpWorkspace("sqlite");
      await dalbo(workspace, ["slices"], AS);
      const [first] = await ranIn(workspace);
      const asked = first?.["id"] ?? "";
      // After `ranIn`, whose write adds a slice, so the two `slices` list the same.
      const plain = await dalbo(workspace, ["slices"], AS);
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

describe("R12: --keep-output, the output kept as a file only when asked (Design 2; reconciliation G1)", () => {
  it(
    "asked, its location and blob kept, the file what it printed; not asked, neither",
    async () => {
      const workspace = await setUpWorkspace("sqlite");
      await dalbo(workspace, ["slice", "add", "--name", "one"], AS);
      const plain = await dalbo(workspace, ["slices"], AS);
      const kept = await dalbo(workspace, ["slices", "--keep-output"], AS);
      expect(kept).toMatchObject({ code: plain.code, stdout: plain.stdout });
      const [notAsked, asked] = rowsOf(await ranIn(workspace), "slices");
      expect(notAsked).toMatchObject({ outputLocation: "", outputBlob: "" });
      const location = asked?.["outputLocation"] ?? "";
      expect(location).not.toBe("");
      const files = await keptAt([workspace, storeOf(workspace)], location);
      expect(files, location).toHaveLength(1);
      const bytes = await readFile(files[0] ?? "");
      expect(new TextDecoder().decode(bytes)).toBe(plain.stdout);
      expect(asked?.["outputBlob"]).toBe(gitBlobOf(bytes));
    },
    SPAWNS_MS,
  );
});

describe("R4: a command that can't reach the store, kept and written later (Done when 4; 7, 9)", () => {
  it(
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

describe("R8b: a command's row in both stores of the pair, however it was run (Design 16)", () => {
  it(
    "run on SQLite alone, its row is in Evolu too once the pair has run",
    async () => {
      const workspace = await setUpWorkspace("parity");
      await dalbo(workspace, ["slices"], { ...AS, DALBO_STORE: "sqlite" });
      expect(await dalbo(workspace, ["slices"], AS)).toMatchObject({ code: 0 });
      await writeIn(workspace, ["devalbo"]);
      const [alone] = rowsOf(await ranIn(workspace, { DALBO_STORE: "sqlite" }, []), "slices");
      expect(alone).toBeDefined();
      const evolu = await ranIn(workspace, { DALBO_STORE: "evolu" }, []);
      expect(evolu.map(({ id }) => id)).toContain(alone?.["id"]);
    },
    SPAWNS_MS,
  );
});

describe("R9: a command with no author keeps no row (Design 18)", () => {
  it(
    "slices with no author, refused, then with one: one row, signed",
    async () => {
      const workspace = await setUpWorkspace("sqlite");
      expect((await dalbo(workspace, ["slices"])).code).toBe(2);
      await dalbo(workspace, ["slices"], AS);
      expect(rowsOf(await ranIn(workspace), "slices")).toMatchObject([{ author: "devalbo" }]);
    },
    SPAWNS_MS,
  );
});

describe("R10: --relay withheld, in every field (Designs 10, 25; slice-012a, V1)", () => {
  it(
    "a login in the relay's address refused, and never kept, its kind where it was (slice-012b, Design 10; slice-012a, Design 1)",
    async () => {
      const workspace = await setUpWorkspace("sqlite");
      const relay = ["--relay", wsAt(joined("someone", ":a-secret@localhost:9/"))];
      expect(await dalbo(workspace, ["slices", ...relay], AS)).toMatchObject({ code: 2 });
      const [row] = rowsOf(await ranIn(workspace), "slices");
      expect(JSON.stringify(row)).not.toContain("a-secret");
      expect(JSON.stringify(row)).not.toContain("someone");
      expect(row?.["refusalCode"]).toBe("VALUE_INVALID");
      expect(row?.["commandTyped"]).toMatch(/--relay "?<withheld: a relay address>"?/u);
      // Words not read resolve to no command: an empty cell in the export's CSV.
      expect(row?.["resolvedToCommand"]).toBe("");
      // An address it takes, in a command read: withheld in both (cl-rv1's review of slice-012b, 3).
      const taken = ["--relay", wsAt("localhost:9/")];
      expect(await dalbo(workspace, ["slices", ...taken], AS)).toMatchObject({ code: 0 });
      const read = rowsOf(await ranIn(workspace), "slices").find(
        (each) => each["refusalCode"] === "",
      );
      expect(JSON.stringify(read)).not.toContain("localhost:9");
      expect(read?.["commandTyped"]).toContain("<withheld: a relay address>");
      expect(read?.["resolvedToCommand"]).toContain("<withheld: a relay address>");
    },
    SPAWNS_MS,
  );
});

/** A port nothing listens on now. */
const freePort = (): Promise<number> =>
  new Promise((resolve) => {
    const server = createServer();
    server.listen(0, () => {
      const at = server.address();
      server.close(() => {
        resolve(typeof at === "object" && at !== null ? at.port : 0);
      });
    });
  });

/** `dalbo relay` on `port`, stopped by SIGTERM once it says it's serving. */
const relayStopped = async (workspace: FilePath, port: number): Promise<void> => {
  const child = spawn(process.execPath, [BIN, "relay", "--port", String(port)], {
    cwd: workspace,
    env: { ...process.env, NO_COLOR: "1", TEST_DALBO_STORE_DIR: storeOf(workspace), ...AS },
  });
  await new Promise<void>((resolve) => {
    child.stdout.on("data", (chunk: Buffer) => {
      if (chunk.toString().includes("until stopped")) resolve();
    });
  });
  const closed = new Promise((resolve) => {
    child.on("close", resolve);
  });
  child.kill("SIGTERM");
  await closed;
};

describe("R11: the relay, stopped by a signal, kept as done (Design 23)", () => {
  it(
    "dalbo relay served, then stopped: its row, done",
    async () => {
      const workspace = await setUpWorkspace("sqlite");
      await relayStopped(workspace, await freePort());
      expect(rowsOf(await ranIn(workspace), "relay")).toMatchObject([
        { commandOutcome: "done", author: "devalbo" },
      ]);
    },
    SPAWNS_MS,
  );
});
