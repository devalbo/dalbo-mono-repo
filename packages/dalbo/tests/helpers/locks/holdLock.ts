// A second process for tests of the lock (slice-003a2c, step 2): takes the store folder's lock
// given, through `holdingLock`, says "ready", and holds it until its stdin closes, or until it's
// killed. Run by `lockHolder` in `sqliteFiles.ts`.
import { NODE_TIMING } from "./timed.ts";
import { holdingLock } from "../../../src/facts/layout/lock.ts";
import { storeFolderSchema } from "../../../src/facts/storeWhere.ts";
import { TEN_SECONDS } from "../../../src/facts/lockWait.ts";

const folder = storeFolderSchema.parse(process.argv[2]);
await holdingLock(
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
