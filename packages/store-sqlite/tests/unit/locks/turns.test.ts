import { DatabaseSync } from "node:sqlite";
import {
  agentSchema,
  commandNameSchema,
  type HolderNotes,
  type LockTiming,
  type NoteFound,
  pidSchema,
  StoreLocked,
  TEN_SECONDS,
  timestampSchema,
} from "dalbo-facts";
import { NODE_TIMING, scratchFolder, waitOf } from "dalbo-facts/shared-test";
import { describe, expect, it, onTestFinished, vi } from "vitest";
import { openedSqlite, type SqliteConnection } from "#src/sqliteFile.ts";
import { sqliteFileSchema } from "#src/sqliteStore.ts";
import { transactionsOn } from "#src/transactions.ts";

/** SQLite's wait, made of turns, the note looked at between them (slice-033d1, Design 2). */

const FOUND: NoteFound = {
  beside: "sqlite",
  holder: {
    process: pidSchema.parse(22),
    clanker: agentSchema.parse("cl-rp1"),
    command: commandNameSchema.parse("sliks tx"),
    since: timestampSchema.parse("2026-12-27T21:00:00.000Z"),
  },
};
const WAIT = TEN_SECONDS.ms();

/** A file, another's connection that may hold it, and mine; both closed as the test ends. */
const twoOn = () => {
  const file = sqliteFileSchema.parse(`${scratchFolder().folder}/dalbo-db.sqlite`);
  const other = new DatabaseSync(file);
  other.exec("PRAGMA journal_mode = WAL; CREATE TABLE kept (x)");
  const client = openedSqlite(file, { waitMs: WAIT, readOnly: false });
  onTestFinished(() => {
    client.close();
    other.close();
  });
  return { file, other, client };
};

const nothing = (): void => {
  // Nothing's done as it looks.
};

/** Notes that say `FOUND` at each look, `atFirst` run at the first. */
const watched = (atFirst: () => void) => {
  const look = vi.fn<() => void>(nothing).mockImplementationOnce(atFirst);
  const notes = {
    had: vi.fn<HolderNotes["had"]>(() => Promise.resolve()),
    letGo: vi.fn<HolderNotes["letGo"]>(() => Promise.resolve()),
    who: vi.fn<HolderNotes["who"]>(() => {
      look();
      return Promise.resolve(FOUND);
    }),
  };
  const naming = { notesIn: () => notes, me: () => FOUND.holder };
  const timing: LockTiming = { ...NODE_TIMING, naming };
  return { notes, timing };
};

/** A list that's held: whose the file is isn't what's tried here. */
const NOT_HELD = vi.fn<() => void>();

/** How long the connection's next statement would wait. */
const waitLeft = (client: SqliteConnection) => {
  const { timeout } = client.prepare("PRAGMA busy_timeout").get() ?? {};
  return timeout;
};

describe("a write that waits for SQLite's lock (slice-033d1)", () => {
  it("looks at the note more than once, and is refused with who it saw", async () => {
    // Arrange
    const { file, other, client } = twoOn();
    other.exec("BEGIN IMMEDIATE");
    const { notes, timing } = watched(nothing);

    // Act
    const refused = transactionsOn(
      client,
      { file, waitMs: waitOf(700).ms(), timing },
      NOT_HELD,
    ).transacted(() => Promise.resolve());

    // Assert
    await expect(refused).rejects.toMatchObject({
      held: "sqlite",
      wait: { lock: "sqlite", seen: [FOUND] },
    });
    expect(notes.who.mock.calls.length).toBeGreaterThanOrEqual(3);
    expect(notes.had).not.toHaveBeenCalled();
  });

  it("has the lock once it's let go in the middle of the wait, and leaves its own note as it holds", async () => {
    // Arrange
    const { file, other, client } = twoOn();
    other.exec("BEGIN IMMEDIATE");
    const { notes, timing } = watched(() => {
      other.exec("COMMIT");
    });

    // Act
    const written = await transactionsOn(
      client,
      { file, waitMs: WAIT, timing },
      NOT_HELD,
    ).transacted(() => {
      client.exec("INSERT INTO kept VALUES (1)");
      return Promise.resolve(notes.letGo.mock.calls.length);
    });

    // Assert
    expect(written).toBe(0);
    expect(notes.had).toHaveBeenCalledWith("sqlite", FOUND.holder);
    expect(notes.letGo).toHaveBeenCalledWith("sqlite");
    expect(other.prepare("SELECT x FROM kept").all()).toHaveLength(1);
  });
});

describe("a wait that isn't whole turns", () => {
  it("is one try that waits for nothing, turns of 200 ms, then what's left, the whole wait put back after each", async () => {
    // Arrange
    const { file, other, client } = twoOn();
    other.exec("BEGIN IMMEDIATE");
    const { timing } = watched(nothing);
    const waitMs = waitOf(450).ms();
    const run = vi.spyOn(client, "exec");

    // Act
    const refused = transactionsOn(client, { file, waitMs, timing }, NOT_HELD).transacted(() =>
      Promise.resolve(),
    );

    // Assert
    await expect(refused).rejects.toThrow(StoreLocked);
    const waits = run.mock.calls.map(([said]) => said).filter((said) => said.includes("PRAGMA"));
    expect(waits.map((said) => Number(said.split(" = ").at(-1)))).toStrictEqual([
      0, 450, 200, 450, 200, 450, 50, 450,
    ]);
  });
});

describe("the statement after a BEGIN (slice-033d1; cl-rv1/800)", () => {
  it("has the whole wait after one that was had in a later turn", async () => {
    // Arrange
    const { file, other, client } = twoOn();
    other.exec("BEGIN IMMEDIATE");
    const { timing } = watched(() => {
      other.exec("COMMIT");
    });

    // Act
    const left = await transactionsOn(client, { file, waitMs: WAIT, timing }, NOT_HELD).transacted(
      () => Promise.resolve(waitLeft(client)),
    );

    // Assert
    expect(left).toBe(WAIT);
  });

  it("has the whole wait after one that was refused", async () => {
    // Arrange
    const { file, other, client } = twoOn();
    other.exec("BEGIN IMMEDIATE");
    const { timing } = watched(nothing);
    const wait = waitOf(450).ms();

    // Act
    const refused = transactionsOn(client, { file, waitMs: wait, timing }, NOT_HELD).transacted(
      () => Promise.resolve(),
    );

    // Assert
    await expect(refused).rejects.toThrow(StoreLocked);
    expect(waitLeft(client)).toBe(wait);
  });
});

describe("a BEGIN that fails for another reason than the lock", () => {
  it("isn't tried again, and that reason is what's thrown", async () => {
    // Arrange
    const { file, client } = twoOn();
    client.exec("BEGIN");
    const { notes, timing } = watched(nothing);

    // Act
    const failed = transactionsOn(client, { file, waitMs: WAIT, timing }, NOT_HELD).transacted(() =>
      Promise.resolve(),
    );

    // Assert
    await expect(failed).rejects.toThrow("within a transaction");
    expect(notes.had).not.toHaveBeenCalled();
    expect(waitLeft(client)).toBe(WAIT);
  });
});
