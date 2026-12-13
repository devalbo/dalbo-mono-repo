import { mkdir } from "node:fs/promises";
import { createRun, Name, Port } from "@evolu/common";
import { createRelay, createRelayDeps } from "@evolu/nodejs";
import { defaultBranded } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import { isNamed, STORE_FILES } from "./storeWhere.ts";
import "./evoluNode.ts";

/** Where a relay is: a WebSocket address (`ws://localhost:4398/`). */
export const relayAddressSchema = defaultBranded(
  "RelayAddress",
  z.url({ protocol: /^wss?$/u }),
).schema();
export type RelayAddress = Inferred<typeof relayAddressSchema>;

/** The relay agents on this machine sync through: `dalbo relay` serves it. */
export const DALBO_RELAY = relayAddressSchema.parse("ws://localhost:4398/");

/** The folder a relay keeps what it relays in: the store folder's `dalbo-db-relay`. */
export const relayFolderSchema = defaultBranded(
  "RelayFolder",
  z.string().refine(isNamed(STORE_FILES.relay), `the relay's folder is named ${STORE_FILES.relay}`),
).schema();
export type RelayFolder = Inferred<typeof relayFolderSchema>;

/** The port a relay listens on; 0 takes any free port (tests). */
export const relayPortSchema = z.int().min(0).max(65_535);

/** A relay this process serves, until it's stopped. */
export interface RunningRelay {
  readonly address: RelayAddress;
  readonly stop: () => Promise<void>;
}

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
