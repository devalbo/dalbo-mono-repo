import { NODE_TIMING } from "../../../helpers/locks/timed.ts";
import { readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { beforeEach, describe, expect, it } from "vitest";
import { holdingLock, StoreLocked } from "../../../../src/facts/layout/lock.ts";
import {
  type StoreFolder,
  STORE_FILES,
  storeFolderSchema,
} from "../../../../src/facts/storeWhere.ts";
import { lockHolder } from "../../../helpers/sqlite/sqliteFiles.ts";
import { scratchFolder } from "../../../helpers/folders.ts";
import { TEN_SECONDS } from "../../../../src/facts/lockWait.ts";
import { waitOf } from "../../../helpers/locks/memoryLock.ts";

let place: ReturnType<typeof scratchFolder>;
let folder: StoreFolder;
beforeEach(() => {
  place = scratchFolder();
  folder = storeFolderSchema.parse(place.folder);
});

const took = (waitMs: number): Promise<string> =>
  holdingLock(folder, () => Promise.resolve("took it"), waitOf(waitMs), NODE_TIMING);

/** The lock held in this process until `letGo`, which waits for it to be let go. */
const heldHere = async (): Promise<{ readonly letGo: () => Promise<void> }> => {
  const { promise, resolve } = Promise.withResolvers<void>();
  const held = holdingLock(folder, () => promise, TEN_SECONDS, NODE_TIMING);
  await sleep(20);
  return {
    letGo: async () => {
      resolve();
      await held;
    },
  };
};

/** The lock leaves an empty file and nothing beside it (choice 2). */
const onlyTheLock = (): void => {
  expect(readdirSync(place.folder)).toEqual([STORE_FILES.lock]);
  expect(statSync(join(place.folder, STORE_FILES.lock)).size).toBe(0);
};

describe("the lock, in one process (choice 2)", () => {
  it("runs its body, gives what it gave, and lets go however it ends", async () => {
    expect(await took(0)).toBe("took it");
    await expect(
      holdingLock(folder, () => Promise.reject(new Error("refused")), TEN_SECONDS, NODE_TIMING),
    ).rejects.toThrow("refused");
    expect(await took(0)).toBe("took it");
    onlyTheLock();
  });

  it("waits for its holder, without stopping it, and is had when it lets go", async () => {
    const first = await heldHere();
    await expect(took(60)).rejects.toThrow(StoreLocked);
    const second = took(5000);
    await first.letGo();
    expect(await second).toBe("took it");
  });

  it("says, once the wait is out, that another dalbo holds it", async () => {
    const first = await heldHere();
    await expect(took(40)).rejects.toThrow(
      `another dalbo holds ${join(place.folder, STORE_FILES.lock)}, still after 40 ms`,
    );
    await first.letGo();
  });

  it("refuses at once a lock file that isn't one, which nothing else may open (H)", async () => {
    writeFileSync(join(place.folder, STORE_FILES.lock), "x".repeat(200));
    const started = Date.now();
    await expect(took(5000)).rejects.toThrow("file is not a database");
    expect(Date.now() - started).toBeLessThan(1000);
  });
});

describe("the lock, between two processes (choice 2)", () => {
  it("is waited for while another holds it, and had once it lets go", async () => {
    const other = await lockHolder(folder);
    try {
      await expect(took(60)).rejects.toThrow(StoreLocked);
    } finally {
      await other.release();
    }
    expect(await took(0)).toBe("took it");
    onlyTheLock();
  });

  it("is had after its holder is killed, leaving nothing behind", async () => {
    const other = await lockHolder(folder);
    await expect(took(60)).rejects.toThrow(StoreLocked);
    await other.kill();
    expect(await took(1000)).toBe("took it");
    onlyTheLock();
  });
});
