import { describe, expect, it } from "vitest";
import { TEN_SECONDS, storeFolderSchema } from "dalbo-facts";
import { StoreUnwritableError, unwritablePathSchema } from "dalbo-store-interface";
import { unwritableError } from "#src/commands/signed/lockedWords.ts";
import { cli } from "#tests/helpers/cli.ts";
import { workspace } from "#tests/helpers/sliceCommands.ts";
import { lockedBySomebody, waitOf } from "dalbo-facts/shared-test";

/** A lock held past its wait, said once for every command, wherever it's met (slice-033, Where a held lock is said). */

const FOLDER = storeFolderSchema.parse("/stores/a");
const LOCKED = lockedBySomebody(FOLDER, TEN_SECONDS.ms(), "sqlite");
const SAID =
  "dalbo: STORE_LOCKED: another dalbo has been using the store at /stores/a for more than 10 s\n  who had it: a dalbo that left no note\n  run this again once it's done";

/** Where a command can meet a store it can't have. */
type Met = "look" | "open";
const MET: readonly Met[] = ["look", "open"];

/** A workspace whose stores throw `error` as `at` says: the look, or the open. */
const throwing = (at: Met, error: Error) => {
  const fake = workspace({});
  const facts = { ...fake.ctx.facts, [at]: () => Promise.reject(error) };
  return { ...fake, ctx: { ...fake.ctx, facts } };
};

describe("a lock held past its wait", () => {
  it.each(MET)("at the %s, is refused, exit 2, no stack", async (at) => {
    // Act
    const ran = await cli(throwing(at, LOCKED), "slices");

    // Assert
    expect([ran.code, ran.printed.join("\n")]).toStrictEqual([2, SAID]);
  });

  it("is refused with no author too, whose run keeps no row", async () => {
    // Arrange
    const fake = throwing("look", LOCKED);
    const env = { ...fake.ctx.env, author: null };

    // Act
    const ran = await cli({ ...fake, ctx: { ...fake.ctx, env } }, "init", "--store", "sqlite");

    // Assert
    expect(ran.code).toBe(2);
  });

  it("keeps the run's row pending, refused, with its code (C6)", async () => {
    // Arrange
    const fake = throwing("open", LOCKED);

    // Act
    await cli(fake, "slice", "add", "--name", "one");

    // Assert
    const kept = [...fake.files].filter(([path]) => path.includes("/pending/"));
    expect(kept.map(([, text]) => text).join("")).toMatch(
      /"commandOutcome":"refused".*"refusalCode":"STORE_LOCKED"/u,
    );
  });
});

describe("a lock held past its wait, met once the store is open", () => {
  it("at a write, is that refusal, never STORE_WRITE_FAILED", async () => {
    // Arrange
    const fake = workspace({});
    const facts: typeof fake.ctx.facts = {
      ...fake.ctx.facts,
      open: async (judged, choice) => {
        const opened = await fake.ctx.facts.open(judged, choice);
        return {
          ...opened,
          write: () => Promise.reject(LOCKED),
        };
      },
    };

    // Act
    const ran = await cli(
      { ...fake, ctx: { ...fake.ctx, facts } },
      "slice",
      "add",
      "--name",
      "one",
    );

    // Assert
    expect([ran.code, ran.printed.join("\n")]).toStrictEqual([2, SAID]);
  });
});

describe("how a throw is said", () => {
  it("says a wait under a second in ms, and passes on what's no lock", async () => {
    // Arrange
    const short = lockedBySomebody(FOLDER, waitOf(40).ms(), "folder");

    // Act, Assert
    const told = await cli(throwing("look", short), "slices");
    expect(told.printed.join("\n")).toContain("for more than 0.04 s");
    await expect(cli(throwing("look", new Error("broke")), "slices")).rejects.toThrow("broke");
  });
});

describe("a SQLite file that can't be written (slice-031a, item 54)", () => {
  const FILE = unwritablePathSchema.parse("/stores/a/dalbo-db.sqlite");

  it("is told of as SQLite's own database, no author's", () => {
    // Act
    const { fault } = unwritableError(new StoreUnwritableError("sqlite", FILE, "EROFS"));

    // Assert
    expect(fault).toStrictEqual({
      stores: ["sqlite"],
      problem: { is: "file", code: "EROFS" },
      where: { is: "database", of: null, making: false },
      writing: null,
    });
  });

  it.each(MET)("at the %s, is refused, exit 2, no stack", async (at) => {
    // Act
    const ran = await cli(
      throwing(at, new StoreUnwritableError("sqlite", FILE, "EACCES")),
      "slices",
    );

    // Assert
    expect([ran.code, ran.printed.join("\n")]).toStrictEqual([
      2,
      "dalbo: STORE_WRITE_FAILED: /stores/a/dalbo-db.sqlite can't be written, and SQLite needs to write there, even to read the store\n  make it writable, then run this again",
    ]);
  });
});
