import { shownWords } from "dalbo-brands";
import { describe, expect, it, vi } from "vitest";
import { waitingLine } from "../../../src/pool/said.ts";
import { type PoolClaim, poolClaimSchema } from "../../../src/pool/workerPool.contract.ts";
import {
  type Asking,
  claimWorkers,
  type PoolFiles,
  type Slot,
} from "../../../src/pool/workerPool.ts";
import { inMemoryPool, type OtherSuite } from "../../helpers/inMemoryPool.ts";

/** A suite's workers, claimed as it starts (bfg-mono-repo's cases, and slice-031h's). */

const MACHINE = { folder: "machine", size: 13 };
const WORKSPACE = { folder: "ours", size: 8 };
const claimBy = (pid: PoolClaim["pid"]): PoolClaim =>
  poolClaimSchema.parse({ pid, workspace: "a-repo", task: `a-folder p${pid}:unit`, since: 1 });
const OTHER = claimBy(7);

const asking = (asked: Partial<Asking>): Asking => {
  const { since: _, ...who } = claimBy(412);
  return {
    who,
    want: 13,
    least: 4,
    patience: 0,
    say: vi.fn<Asking["say"]>(),
    waitingLine,
    ...asked,
  };
};
const SHORT = { want: 3, least: undefined };

/** Slots `from` to `to` of `folder` held by another. */
const taken = (take: OtherSuite["take"], from: Slot, to: Slot, folder = "machine") => {
  for (let slot = from; slot <= to; slot += 1) take(folder, slot, OTHER);
};

describe("a suite's workers", () => {
  it("are all it wants where they're free, and are given back", () => {
    const { files, held, pauses } = inMemoryPool();
    const claimed = claimWorkers([MACHINE], files, asking({ patience: 9000 }));
    expect([claimed.workers, held.size, pauses]).toEqual([13, 13, []]);
    expect(claimed.claim).toEqual({ ...claimBy(412), since: 1000 });
    claimed.giveBack();
    expect(held.size).toBe(0);
  });

  it("are what's free for a short one, and one with none free, and it never waits", () => {
    const { files, held, pauses, take } = inMemoryPool();
    taken(take, 1, 11);
    expect(claimWorkers([MACHINE], files, asking(SHORT)).workers).toBe(2);
    expect(claimWorkers([MACHINE], files, asking(SHORT)).workers).toBe(1);
    expect([held.size, pauses]).toEqual([13, []]);
  });

  it("are waited for by a long one, all it wants, and then what's free once its patience ends", () => {
    const { files, pauses, take } = inMemoryPool();
    taken(take, 1, 5);
    expect(claimWorkers([MACHINE], files, asking({ patience: 3000 })).workers).toBe(8);
    expect(pauses).toEqual([1000, 1000, 1000]);
  });

  it("are all it wants where they come free while it waits", () => {
    const { files, take } = inMemoryPool((paused, other) => {
      if (paused === 1) other.freeAll();
    });
    taken(take, 1, 13);
    expect(claimWorkers([MACHINE], files, asking({ patience: 60_000 })).workers).toBe(13);
  });

  it("are never fewer than its least, however long that takes, and each minute it says so", () => {
    const { files, pauses, take } = inMemoryPool((paused, other) => {
      if (paused === 149) other.free("machine", 1);
    });
    taken(take, 1, 10);
    const say = vi.fn<Asking["say"]>();
    expect(claimWorkers([MACHINE], files, asking({ say })).workers).toBe(4);
    expect(pauses).toHaveLength(150);
    const line = shownWords(
      "vitest-preset: waiting for 4 workers; held by a-folder p7:unit (process 7)",
    );
    expect(say.mock.calls).toEqual([[line], [line]]);
  });
});

describe("a suite that comes out with fewer than it waited for", () => {
  it("gives them all back, waits a little, not a set time, and looks again", () => {
    let raced = false;
    const { files, pauses, take } = inMemoryPool((_, other) => {
      expect(other.held.size).toBe(10);
      other.freeAll();
    });
    // Another suite takes ten just as this one has its third.
    const racing: PoolFiles = {
      ...files,
      claim: (folder, slot, claim) => {
        if (!raced && slot === 4) {
          raced = true;
          taken(take, 4, 13);
        }
        return files.claim(folder, slot, claim);
      },
    };
    vi.spyOn(Math, "random").mockReturnValue(0.25);
    expect(claimWorkers([MACHINE], racing, asking({})).workers).toBe(13);
    expect(pauses).toEqual([250]);
    vi.restoreAllMocks();
  });
});

describe("a workspace's own limit", () => {
  it("is never passed by its suites together, and leaves the rest for another workspace's", () => {
    const { files, held } = inMemoryPool();
    const pools = [WORKSPACE, MACHINE] as const;
    expect(claimWorkers(pools, files, asking({ want: 5 })).workers).toBe(5);
    expect(claimWorkers(pools, files, asking({ want: 5, least: undefined })).workers).toBe(3);
    // A short suite has its one worker all the same.
    expect(claimWorkers(pools, files, asking(SHORT)).workers).toBe(1);
    expect(held.size).toBe(16);
    expect(claimWorkers([MACHINE], files, asking({})).workers).toBe(5);
  });

  it("gives its slot back where the machine has none for it", () => {
    const { files, held, take } = inMemoryPool();
    taken(take, 1, 13);
    expect(claimWorkers([WORKSPACE, MACHINE], files, asking(SHORT)).workers).toBe(1);
    expect(held.size).toBe(13);
  });

  it("is waited for as the machine's is", () => {
    const { files, pauses, take } = inMemoryPool((_, other) => {
      other.freeAll();
    });
    taken(take, 1, 6, "ours");
    expect(claimWorkers([WORKSPACE, MACHINE], files, asking({})).workers).toBe(8);
    expect(pauses).toEqual([1000]);
  });
});

describe("a pool that fails on the way", () => {
  it.each([
    { what: "in the machine's folder", folder: "machine" },
    { what: "in the workspace's", folder: "ours" },
  ])("$what has back what was taken, and says why", ({ folder }) => {
    const { files, held } = inMemoryPool();
    const failing: PoolFiles = {
      ...files,
      claim: (at, slot, claim) => {
        if (at === folder && slot === 3) throw new Error("ENOSPC");
        return files.claim(at, slot, claim);
      },
    };
    expect(() => claimWorkers([WORKSPACE, MACHINE], failing, asking({}))).toThrow("ENOSPC");
    expect(held.size).toBe(0);
  });
});
