import { join } from "node:path";
import { type RelayAddress, relayFolderSchema, type RunningRelay, STORE_FILES } from "dalbo-facts";
import { NO_RELAY } from "dalbo-facts/shared-test";
import { startRelay } from "dalbo-store-evolu";
import { tempFolder } from "dalbo-vitest-preset";
import { afterAll, beforeAll } from "vitest";

/**
 * Serves a relay for the test file that calls this, so Evolu syncs with it rather than waiting for
 * one, and never meets a relay of the machine's own; gives the option that names it.
 */
export const relayForTests = (): (() => readonly ["--relay", RelayAddress]) => {
  const relay: { running?: RunningRelay } = {};
  beforeAll(async () => {
    relay.running = await startRelay(
      relayFolderSchema.parse(join(tempFolder("dalbo-bin-relay-"), STORE_FILES.relay)),
      0,
    );
  });
  afterAll(async () => {
    await relay.running?.stop();
  });
  return () => ["--relay", relay.running?.address ?? NO_RELAY];
};
