import { describe, expect, it } from "vitest";
import { StoreLocked } from "../../../src/facts/json/storeLocked.ts";
import { TEN_SECONDS } from "../../../src/facts/lockWait.ts";
import { StoreUnwritable, unwritablePathSchema } from "../../../src/facts/sqlite/unwritable.ts";
import { storeFolderSchema } from "../../../src/facts/storeWhere.ts";
import { cli } from "../../helpers/cli.ts";
import { workspace } from "../../helpers/sliceCommands.ts";
import { waitOf } from "../../helpers/locks/memoryLock.ts";

/** A lock held past its wait, said once for every command, wherever it's met (slice-033, Where a held lock is said). */

const FOLDER = storeFolderSchema.parse("/stores/a");
const LOCKED = new StoreLocked(FOLDER, TEN_SECONDS.ms(), "sqlite");
const SAID =
  "dalbo: STORE_LOCKED: another dalbo has been using the store at /stores/a for more than 10 s\n  run this again once it's done";

/** A workspace whose stores throw `error` as `at` says: the look, or the open. */
const throwing = (at: "look" | "open", error: Error) => {
  const fake = workspace();
  const facts = { ...fake.ctx.facts, [at]: () => Promise.reject(error) };
  return { ...fake, ctx: { ...fake.ctx, facts } };
};

describe("a lock held past its wait", () => {
  it.each(["look", "open"] as const)("at the %s, is refused, exit 2, no stack", async (at) => {
    const ran = await cli(throwing(at, LOCKED), "slices");
    expect([ran.code, ran.printed.join("\n")]).toEqual([2, SAID]);
  });

  it("is refused with no author too, whose run keeps no row", async () => {
    const fake = throwing("look", LOCKED);
    const env = { ...fake.ctx.env, author: null };
    const ran = await cli({ ...fake, ctx: { ...fake.ctx, env } }, "init", "--store", "sqlite");
    expect(ran.code).toBe(2);
  });

  it("keeps the run's row pending, refused, with its code (C6)", async () => {
    const fake = throwing("open", LOCKED);
    await cli(fake, "slice", "add", "--name", "one");
    const kept = [...fake.files].flatMap(([path, text]) =>
      path.includes("/pending/") ? [text] : [],
    );
    expect(kept.join("")).toMatch(/"commandOutcome":"refused".*"refusalCode":"STORE_LOCKED"/u);
  });
});

describe("a lock held past its wait, met once the store is open", () => {
  it("at a write, is that refusal, never STORE_WRITE_FAILED", async () => {
    const fake = workspace();
    const facts: typeof fake.ctx.facts = {
      ...fake.ctx.facts,
      open: async (judged, choice) => ({
        ...(await fake.ctx.facts.open(judged, choice)),
        write: () => Promise.reject(LOCKED),
      }),
    };
    const ran = await cli(
      { ...fake, ctx: { ...fake.ctx, facts } },
      "slice",
      "add",
      "--name",
      "one",
    );
    expect([ran.code, ran.printed.join("\n")]).toEqual([2, SAID]);
  });
});

describe("how a throw is said", () => {
  it("says a wait under a second in ms, and passes on what's no lock", async () => {
    const short = new StoreLocked(FOLDER, waitOf(40).ms(), "folder");
    expect((await cli(throwing("look", short), "slices")).printed.join("\n")).toContain(
      "for more than 0.04 s",
    );
    await expect(cli(throwing("look", new Error("broke")), "slices")).rejects.toThrow("broke");
  });
});

describe("a SQLite file that can't be written (slice-031a, item 54)", () => {
  const FILE = unwritablePathSchema.parse("/stores/a/dalbo-db.sqlite");

  it.each(["look", "open"] as const)("at the %s, is refused, exit 2, no stack", async (at) => {
    const ran = await cli(throwing(at, new StoreUnwritable(FILE)), "slices");
    expect([ran.code, ran.printed.join("\n")]).toEqual([
      2,
      "dalbo: STORE_WRITE_FAILED: /stores/a/dalbo-db.sqlite can't be written, and SQLite needs to write there, even to read the store\n  make it writable, then run this again",
    ]);
  });
});
