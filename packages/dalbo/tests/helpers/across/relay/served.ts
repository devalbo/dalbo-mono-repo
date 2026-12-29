import { join } from "node:path";
import { type RelayAddress, relayFolderSchema, type RunningRelay, STORE_FILES } from "dalbo-facts";
import { NO_RELAY } from "dalbo-facts/shared-test";
import { startRelay } from "dalbo-store-evolu";
import { tempFolder } from "dalbo-vitest-preset";

/** A relay of a test file's own, served and stopped by it: `address` is one nothing listens on till it's served. */
export interface OwnRelay {
  readonly serves: () => Promise<void>;
  readonly stops: () => Promise<void>;
  readonly address: () => RelayAddress;
}

export const ownRelay = (): OwnRelay => {
  const running: RunningRelay[] = [];
  return {
    serves: async () => {
      const folder = join(tempFolder("dalbo-bin-relay-"), STORE_FILES.relay);
      const relay = await startRelay(relayFolderSchema.parse(folder), 0);
      running.push(relay);
    },
    stops: async () => {
      await running.at(-1)?.stop();
    },
    address: () => running.at(-1)?.address ?? NO_RELAY,
  };
};
