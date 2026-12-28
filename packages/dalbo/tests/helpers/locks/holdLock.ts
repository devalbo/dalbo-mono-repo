// A second process for tests of the lock (slice-003a2c, step 2): takes the store folder's lock
// given, through `holdingLockBy`, says "ready", and holds it until its stdin closes, or until it's
// killed. Run by `lockHolder.ts`.
import { NODE_TIMING } from "dalbo-facts/shared-test";
import { nodeLock } from "dalbo-store-sqlite";
import { holdingLockBy } from "../../../src/facts/layout/lock.ts";
import { storeFolderSchema, TEN_SECONDS } from "dalbo-facts";

const folder = storeFolderSchema.parse(process.argv[2]);
await holdingLockBy(nodeLock)(
  folder,
  async () => {
    process.stdout.write("ready\n");
    process.stdin.resume();
    await new Promise<void>((resolve) => {
      process.stdin.on("end", resolve);
    });
  },
  TEN_SECONDS,
  NODE_TIMING,
);
