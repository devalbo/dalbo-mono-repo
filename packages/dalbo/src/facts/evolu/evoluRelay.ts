import { mkdir } from "node:fs/promises";
import { createRun, Name, Port } from "@evolu/common";
import { createRelay, createRelayDeps } from "@evolu/nodejs";
import {
  type RelayFolder,
  relayAddressSchema,
  relayPortSchema,
  type RunningRelay,
} from "../relayAddress.ts";
import { STORE_FILES } from "../storeWhere.ts";
import "./evoluNode.ts";

/**
 * Serves an Evolu relay on this machine, for the authors' databases to meet through. It keeps what
 * it relays in `dalbo-db-relay.db` in `folder`: plaintext, as Evolu's relay does, though the facts
 * in it are encrypted with the group's key. Evolu's relay takes no host, so it listens on every
 * interface: the machine's firewall decides who else can reach it. The `address` says which port.
 */
export const startRelay = async (folder: RelayFolder, port: number): Promise<RunningRelay> => {
  await mkdir(folder, { recursive: true });
  const previous = process.cwd();
  // Evolu's Node driver opens `<name>.db` in the working directory.
  process.chdir(folder);
  const run = createRun(createRelayDeps());
  const relay = await run.ok(
    createRelay({
      port: Port.orThrow(relayPortSchema.parse(port)),
      name: Name.orThrow(STORE_FILES.relay),
      isOwnerWithinQuota: () => true,
    }),
  );
  process.chdir(previous);
  return {
    address: relayAddressSchema.parse(`ws://localhost:${String(relay.port)}/`),
    stop: async () => {
      await relay[Symbol.asyncDispose]();
      run[Symbol.dispose]();
    },
  };
};
