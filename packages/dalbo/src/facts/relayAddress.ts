import { defaultBranded } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import { isNamed, STORE_FILES } from "./storeWhere.ts";

/**
 * Where a relay is, and where it keeps what it relays: what a command names of a relay, with nothing
 * of Node's or Evolu's, so the core can name one in a browser (slice-003a2a, Design 8). Serving one is
 * `evoluRelay.ts`'s.
 */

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
