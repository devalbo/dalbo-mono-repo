import { chmodSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { tempFolder } from "../../../src/inTests/tempFolders.ts";
import {
  isAlive,
  linkedAt,
  POOL_FILES,
  stillHeld,
  takenAway,
} from "../../../src/pool/poolFiles.ts";
import { type PoolClaim, poolClaimSchema } from "../../../src/pool/workerPool.contract.ts";

/** The pool's slot files, on a pool in a throwaway folder (bfg-mono-repo's cases, and slice-031h's). */

const claimBy = (pid: PoolClaim["pid"], since = Date.now()): PoolClaim =>
  poolClaimSchema.parse({ pid, workspace: "a-repo", task: "a-folder dalbo:unit", since });

const OURS = claimBy(process.pid);
/** Process 1, always there, and not ours to signal. */
const ANOTHERS = claimBy(1);
const GONE = claimBy(2_147_483_646);

const poolOf = (...slots: readonly unknown[]) => {
  const pool = join(tempFolder("pool-"), "workers-1");
  mkdirSync(pool);
  for (const [at, slot] of slots.entries())
    writeFileSync(
      join(pool, `slot-${at + 1}.claim`),
      typeof slot === "string" ? slot : JSON.stringify(slot),
    );
  return pool;
};
const leftIn = (pool: ReturnType<typeof poolOf>) =>
  Object.fromEntries(
    readdirSync(pool).map((name) => [name, readFileSync(join(pool, name), "utf8")]),
  );

describe("a slot", () => {
  it("is made once, its folder too, and is free again given back", () => {
    const pool = join(tempFolder("pool-"), "machine", "workers-1");
    expect(POOL_FILES.holder(pool, 1)).toBeUndefined();
    expect(POOL_FILES.claim(pool, 1, OURS)).toBe(true);
    expect(POOL_FILES.claim(pool, 1, OURS)).toBe(false);
    expect(POOL_FILES.holder(pool, 1)).toEqual(OURS);
    expect(leftIn(pool)).toEqual({ "slot-1.claim": JSON.stringify(OURS) });
    POOL_FILES.giveBack(pool, 1, OURS);
    expect(leftIn(pool)).toEqual({});
  });

  it.each([
    { what: "whose process is gone", before: GONE },
    { what: "claimed before the machine started", before: claimBy(1, 1000) },
    { what: "whose file isn't a claim", before: "412" },
    { what: "whose file is cut short", before: '{"pid":' },
  ])("$what is free, and taken", ({ before }) => {
    const pool = poolOf(before);
    expect(POOL_FILES.holder(pool, 1)).toBeUndefined();
    expect(POOL_FILES.claim(pool, 1, OURS)).toBe(true);
    expect(leftIn(pool)).toEqual({ "slot-1.claim": JSON.stringify(OURS) });
  });

  it("another's live process holds is neither taken nor given back", () => {
    const pool = poolOf(ANOTHERS);
    expect(POOL_FILES.claim(pool, 1, OURS)).toBe(false);
    POOL_FILES.giveBack(pool, 1, OURS);
    expect(POOL_FILES.holder(pool, 1)).toEqual(ANOTHERS);
  });

  it("this process claimed at another moment isn't given back", () => {
    const later = { ...OURS, since: OURS.since + 1 };
    const pool = poolOf(later);
    POOL_FILES.giveBack(pool, 1, OURS);
    expect(POOL_FILES.holder(pool, 1)).toEqual(later);
  });
});

describe("a dead slot's file, taken away", () => {
  it("is put back where another suite remade it first", () => {
    const pool = poolOf(ANOTHERS);
    takenAway(join(pool, "slot-1.claim"), "what was read");
    expect(leftIn(pool)).toEqual({ "slot-1.claim": JSON.stringify(ANOTHERS) });
  });

  it("is no matter where another suite took it first", () => {
    const pool = poolOf();
    takenAway(join(pool, "slot-1.claim"), "what was read");
    expect(leftIn(pool)).toEqual({});
  });

  it("isn't put back over a third suite's", () => {
    const pool = poolOf(ANOTHERS, "moved aside");
    expect(linkedAt(join(pool, "slot-2.claim"), join(pool, "slot-1.claim"))).toBe(false);
    expect(leftIn(pool)["slot-1.claim"]).toBe(JSON.stringify(ANOTHERS));
  });
});

describe("a pool that can't be used throws, and no slot is taken for held", () => {
  it("where its folder can't be written", () => {
    const folder = tempFolder("pool-");
    chmodSync(folder, 0o500);
    expect(() => POOL_FILES.claim(join(folder, "workers-1"), 1, OURS)).toThrow("EACCES");
  });

  it("where a file is in its folder's place, or a folder in a slot's", () => {
    const folder = tempFolder("pool-");
    writeFileSync(join(folder, "workers-1"), "");
    expect(() => POOL_FILES.holder(join(folder, "workers-1"), 1)).toThrow("ENOTDIR");
    expect(() => {
      takenAway(join(folder, "workers-1", "slot-1.claim"), "what was read");
    }).toThrow("ENOTDIR");
    expect(() => linkedAt(join(folder, "none"), join(folder, "slot"))).toThrow("ENOENT");
  });
});

describe("whether a claim still holds its slot", () => {
  it("is so while its process lives, if it was made since the machine started", () => {
    const claim = claimBy(412, 1000);
    expect(stillHeld(claim, 999, () => true)).toBe(true);
    expect(stillHeld(claim, 1000, () => true)).toBe(true);
    expect(stillHeld(claim, 1001, () => true)).toBe(false);
    expect(stillHeld(claim, 999, () => false)).toBe(false);
  });

  it("asks of a process whether it's there, one we may not signal too", () => {
    expect([process.pid, 1, GONE.pid].map((pid) => isAlive(pid))).toEqual([true, true, false]);
  });
});

describe("the pool's clock", () => {
  it("pauses for as long as it's asked", () => {
    const before = POOL_FILES.now();
    POOL_FILES.pause(20);
    expect(POOL_FILES.now() - before).toBeGreaterThanOrEqual(19);
  });
});
