import { mkdir } from "node:fs/promises";
import { createRun, Name, Port } from "@evolu/common";
import { installPolyfills } from "@evolu/common/polyfills";
import { createRelay, createRelayDeps } from "@evolu/nodejs";
import {
  type RelayFolder,
  relayAddressSchema,
  relayPortSchema,
  type RunningRelay,
  STORE_FILES,
} from "dalbo-facts";
import type { z } from "zod";
import { drivenIn } from "./drivenIn.ts";

installPolyfills();

/**
 * Serves an Evolu relay on this machine, for the authors' databases to meet through. It keeps what
 * it relays in `dalbo-db-relay.db` in `folder`: plaintext, as Evolu's relay does, though the facts
 * in it are encrypted with the group's key. Evolu's relay takes no host, so it listens on every
 * interface: the machine's firewall decides who else can reach it. The `address` says which port.
 */
export const startRelay = async (
  folder: RelayFolder,
  port: z.input<typeof relayPortSchema>,
): Promise<RunningRelay> => {
  await mkdir(folder, { recursive: true });
  const deps = createRelayDeps();
  const run = createRun({ ...deps, createSqliteDriver: drivenIn(folder, deps.createSqliteDriver) });
  const asked = relayPortSchema.parse(port);
  const relay = await run.ok(
    createRelay({
      port: Port.orThrow(asked),
      name: Name.orThrow(STORE_FILES.relay),
      isOwnerWithinQuota: () => true,
    }),
  );
  return {
    address: relayAddressSchema.parse(`ws://localhost:${String(relay.port)}/`),
    stop: async () => {
      await relay[Symbol.asyncDispose]();
      run[Symbol.dispose]();
    },
  };
};
