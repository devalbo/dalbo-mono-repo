import { readdir } from "node:fs/promises";
import { join } from "node:path";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import type { FilePath, SliceState } from "dalbo-facts";
import {
  dalbo,
  freshWorkspace,
  type RealRun,
  relayForTests,
  setUpWorkspace,
} from "#tests/helpers/realDalbo.ts";

/**
 * The real binary, `node bin/dalbo.ts`, as a child process: what the unit tests' fakes can't show,
 * how it exits, what reaches stdout and stderr, and what lands in the stores. Each run is in a
 * workspace of its own, with `TEST_DALBO_STORE_DIR` naming its store folder, so dalbo never asks
 * git for anything. The test serves a relay, so Evolu syncs rather than waiting for one. Each test
 * spawns dalbo (Node and its imports) several times, each opening both stores: a program's limit.
 */

/** The test's relay, for every command that opens Evolu. */
const viaRelay = relayForTests();

const ADD = [
  "slice",
  "add",
  "--name",
  "promote the minimum from the archive",
  "--author",
  "devalbo",
];

/** A shell with `DALBO_AUTHOR` set, as devalbo's is (slice-002a2, Design 2). */
const AS_DEVALBO = { DALBO_AUTHOR: "devalbo" };

/** The same, each command on SQLite alone. */
const ON_SQLITE = { ...AS_DEVALBO, DALBO_STORE: "sqlite" };
const ON_EVOLU_AS_ANOTHER = { DALBO_AUTHOR: "cl-b", DALBO_STORE: "evolu" };

const ASSIGN = ["slice", "assign", "slice-001", "clanker-d-albo-1", "--author", "devalbo"];
const setTo = (state: SliceState) => [
  "slice",
  "set",
  "slice-001",
  "--state",
  state,
  "--author",
  "devalbo",
];

const SLICES = [
  "slice-001  building  clanker-d-albo-1  promote the minimum from the archive",
  "slice-002  -  -  promote the minimum from the archive",
  "",
].join("\n");
const NONE_LISTED = { code: 0, stdout: "dalbo: no slices\n", stderr: "" };
const LISTED = { code: 0, stdout: SLICES, stderr: "" };

/** `slices` from `store` alone, as DALBO_STORE picks it for tests (slice-002a2, Design 1). */
const alone = (workspace: FilePath, store: "sqlite" | "evolu") =>
  dalbo(workspace, ["slices", ...viaRelay()], { ...AS_DEVALBO, DALBO_STORE: store });

/**
 * What `facts copy` says it copied: the runs apart, each write's own commandRan being copied too, held to parity as any
 * row (slice-013a, Designs 15 and 16); and its locks' measures left out, as many as it took locks (slice-033a).
 */
const copiedIn = (stdout: RealRun["stdout"]) => {
  const all = stdout.split("\n").filter(Boolean);
  return {
    ran: all.filter((line) => line.includes(" commandRan ")),
    lines: all.filter((line) => !/ (?:commandRan|measured) /u.test(line)),
  };
};

describe("bin/dalbo.ts", { timeout: PROGRAM_LIMIT_MS }, () => {
  it("prints its usage for help and exits 0; exits 2 for a command it doesn't know", async () => {
    // Arrange
    const workspace = await setUpWorkspace("parity");

    // Act
    const help = await dalbo(workspace, ["help"], {});

    // Assert
    expect(help).toMatchObject({ code: 0, stderr: "" });
    expect(help.stdout).toMatch(/^usage:\n {2}dalbo slice: a piece of work\n {4}dalbo slice add /u);

    // Act
    const unknown = await dalbo(workspace, ["agents"], {});

    // Assert
    expect(unknown).toMatchObject({ code: 2, stderr: "" });
    expect(unknown.stdout).toMatch(/^usage:/u);
  });

  it("keeps stderr clean when the shell running the tests sets FORCE_COLOR", async () => {
    // Arrange
    vi.stubEnv("FORCE_COLOR", "1");

    // Act, Assert
    try {
      const workspace = await freshWorkspace();
      await expect(dalbo(workspace, ["help"], {})).resolves.toMatchObject({
        code: 0,
        stderr: "",
      });
    } finally {
      vi.unstubAllEnvs();
    }
  });
});

describe("bin/dalbo.ts: validation's commands", { timeout: PROGRAM_LIMIT_MS }, () => {
  it("runs validation's commands, writing both stores and reading each", async () => {
    // Arrange
    const workspace = await setUpWorkspace("parity");

    // Act
    const none = await dalbo(workspace, ["slices"], AS_DEVALBO);

    // Assert
    expect(none).toStrictEqual(NONE_LISTED);

    // Act
    const added = await dalbo(workspace, [...ADD, ...viaRelay()], {});
    const second = await dalbo(workspace, [...ADD, ...viaRelay()], {});

    // Assert
    expect([added.code, added.stderr, added.stdout, second.stdout]).toStrictEqual([
      0,
      "",
      expect.stringMatching(/^dalbo: slice-001 added [\w-]{8} to sqlite and evolu\n$/u),
      expect.stringMatching(/^dalbo: slice-002 /u),
    ]);

    // Act
    const assigned = await dalbo(workspace, [...ASSIGN, ...viaRelay()], {});
    const moved = await dalbo(workspace, [...setTo("building"), ...viaRelay()], {});

    // Assert
    expect([assigned.code, moved.code]).toStrictEqual([0, 0]);

    // Act
    const listed = await dalbo(workspace, ["slices"], AS_DEVALBO);
    const bySqlite = await alone(workspace, "sqlite");
    const byEvolu = await alone(workspace, "evolu");

    // Assert
    expect([listed, bySqlite, byEvolu]).toStrictEqual([LISTED, LISTED, LISTED]);
    const names = await readdir(join(workspace, "store"));
    expect(names.toSorted()).toStrictEqual([
      "dalbo-db-evolu",
      "dalbo-db.sqlite",
      "dalbo-store.json",
      "dalbo-store.lock",
      "unfinished",
    ]);
  });
});

describe("bin/dalbo.ts: its own timings", { timeout: PROGRAM_LIMIT_MS }, () => {
  it("prints them on stderr after the output, with DALBO_TIMINGS, the output unchanged", async () => {
    // Arrange
    const workspace = await setUpWorkspace("parity");

    // Act
    const added = await dalbo(workspace, [...ADD, ...viaRelay()], { DALBO_TIMINGS: "1" });

    // Assert
    expect(added.code).toBe(0);
    expect(added.stdout).toMatch(/^dalbo: slice-001 added [\w-]{8} to sqlite and evolu\n$/u);
    expect(added.stderr).toMatch(/^dalbo: timings, in ms, [\d.]+ in all:\n/u);
    // The pair's SQLite write is held open while Evolu writes (slice-003a1): `sqlite writeHeld`.
    for (const part of ["sqlite open", "sqlite writeHeld", "evolu open", "evolu write"]) {
      expect(added.stderr).toMatch(new RegExp(`\n  ${part}(?: ×\\d+)?  [\\d.]+\n`, "u"));
    }
  });
});

describe("bin/dalbo.ts: refusals", { timeout: PROGRAM_LIMIT_MS }, () => {
  it("refuses what validation expects it to, on stdout, with exit code 2", async () => {
    // Arrange
    const workspace = await setUpWorkspace("parity");
    await dalbo(workspace, [...ADD, ...viaRelay()], {});
    await dalbo(workspace, [...setTo("building"), ...viaRelay()], {});
    const unsigned = ["slice", "set", "slice-001", "--state", "planned"];

    // Act, Assert
    await expect(dalbo(workspace, unsigned, {})).resolves.toStrictEqual({
      code: 2,
      stdout:
        "dalbo: AUTHOR_REQUIRED: no author: neither --author nor DALBO_AUTHOR names one\n  set DALBO_AUTHOR for this shell: export DALBO_AUTHOR=<you>\n",
      stderr: "",
    });

    // Act
    const named = await dalbo(workspace, [...unsigned, ...viaRelay()], AS_DEVALBO);

    // Assert
    expect(named).toMatchObject({ code: 0, stderr: "" });
    expect(named.stdout).toMatch(/^dalbo: slice-001 set [\w-]{8} to sqlite and evolu\n$/u);

    // Arrange
    const missing = ["slice", "set", "slice-999", "--state", "building", "--author", "devalbo"];

    // Act, Assert
    await expect(dalbo(workspace, [...missing, ...viaRelay()], {})).resolves.toStrictEqual({
      code: 2,
      stdout: "dalbo: SLICE_NOT_FOUND: no slice slice-999\n  add it before setting it\n",
      stderr: "",
    });
    await expect(
      dalbo(workspace, [...setTo("landed-on-parent"), ...viaRelay()], {}),
    ).resolves.toStrictEqual({
      code: 2,
      stdout:
        "dalbo: SLICE_MOVE_INVALID: slice-001 has no parent to land on\n  a slice at the top lands on main\n",
      stderr: "",
    });
  });
});

describe(
  "bin/dalbo.ts: stores that differ (slice-002a2, Design 1)",
  { timeout: PROGRAM_LIMIT_MS },
  () => {
    it("refuses every command once a fact is in SQLite alone, naming it and facts copy", async () => {
      // Arrange
      const workspace = await setUpWorkspace("parity");

      // Act, Assert
      const ran = await dalbo(workspace, ["slice", "add", "--name", "one store"], ON_SQLITE);
      expect(ran.code).toBe(0);
      for (const words of [["slices"], ["slice", "add", "--name", "another"]]) {
        const refused = await dalbo(workspace, [...words, ...viaRelay()], AS_DEVALBO);
        expect(refused.code).toBe(2);
        expect(refused.stdout).toMatch(
          /^dalbo: STORE_PARITY: the stores differ: sliceAdded slice-001 [\w-]{8} isn't in evolu\n {2}copy what each is missing: pnpm dalbo facts copy\n$/u,
        );
      }
    });
  },
);

describe("bin/dalbo.ts: facts copy (slice-002a2, Design 5)", { timeout: PROGRAM_LIMIT_MS }, () => {
  it("copies what each store is missing, another author's Evolu fact too, and parity holds", async () => {
    // Arrange
    const workspace = await setUpWorkspace("parity");
    const mine = await dalbo(workspace, ["slice", "add", "--name", "mine"], ON_SQLITE);
    const add = ["slice", "add", "--name", "theirs", ...viaRelay()];
    const theirs = await dalbo(workspace, add, ON_EVOLU_AS_ANOTHER);
    expect([mine.code, theirs.code]).toStrictEqual([0, 0]);

    // Act
    const copied = await dalbo(workspace, ["facts", "copy", ...viaRelay()], AS_DEVALBO);

    // Assert
    expect(copied).toMatchObject({ code: 0, stderr: "" });
    const { lines, ran } = copiedIn(copied.stdout);
    expect({ copied: lines.length, ran: ran.length }).toStrictEqual({ copied: 2, ran: 2 });
    for (const to of ["sqlite", "evolu"]) {
      expect(lines).toContainEqual(
        expect.stringMatching(
          new RegExp(`^dalbo: copied sliceAdded slice-001 [\\w-]{8} to ${to}$`, "u"),
        ),
      );
    }

    // Act
    // The stores agree: parity lists, and each alone lists the same.
    const listed = await dalbo(workspace, ["slices", ...viaRelay()], AS_DEVALBO);
    const bySqlite = await alone(workspace, "sqlite");
    const byEvolu = await alone(workspace, "evolu");

    // Assert
    expect([listed.code, bySqlite.stdout, byEvolu.stdout]).toStrictEqual([
      0,
      listed.stdout,
      listed.stdout,
    ]);

    // Act
    const again = await dalbo(workspace, ["facts", "copy", ...viaRelay()], AS_DEVALBO);

    // Assert
    expect(again.stdout).toBe("dalbo: nothing to copy\n");
  });
});
