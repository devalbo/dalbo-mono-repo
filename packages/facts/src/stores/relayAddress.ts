import { defaultBranded } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import { isNamed, STORE_FILES } from "./storeWhere.ts";

/**
 * Where a relay is, and where it keeps what it relays: what a command names of a relay, with nothing
 * of Node's or Evolu's, so the core can name one in a browser (slice-003a2a, Design 8). Serving one is
 * `evoluRelay.ts`'s.
 */

/** An address as it's given, before its brand takes it. */
type GivenAddress = z.input<z.ZodURL>;

/**
 * An address as the URL standard writes it (`ws://localhost:4499` as `ws://localhost:4499/`); one
 * that isn't a URL as it is, left to the URL's own refusal.
 */
const writtenOf = (address: unknown): GivenAddress => {
  const given = String(address);
  return URL.canParse(given) ? new URL(given).href : given;
};

/** What Evolu refuses in an address the standard writes: a user, a password, a fragment, port 0. */
const isRelayable = (address: GivenAddress): boolean => {
  if (!URL.canParse(address)) return true;
  const { username, password, hash, port } = new URL(address);
  return [username, password, hash].every((part) => part === "") && port !== "0";
};

/**
 * Where a relay is: a WebSocket address (`ws://localhost:4398/`), as the URL standard writes it,
 * since Evolu takes no other and throws, past dalbo's refusals (slice-012b, Design 10). One that's
 * written otherwise is refused, naming the way it's written, never changed to it.
 */
export const relayAddressSchema = defaultBranded(
  "RelayAddress",
  z
    .url({ protocol: /^wss?$/u, error: "a relay's address is a ws:// or wss:// URL" })
    // Asked first, and the last asked of one refused: the form named next would print a login back.
    .refine(isRelayable, {
      error: "a relay's address has no user, password or fragment, nor port 0",
      abort: true,
    })
    .refine((address) => writtenOf(address) === address, {
      error: (issue) => `give it as the URL standard writes it: ${writtenOf(issue.input)}`,
    }),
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
export type RelayPort = Inferred<typeof relayPortSchema>;

/** A relay this process serves, until it's stopped. */
export interface RunningRelay {
  readonly address: RelayAddress;
  readonly stop: () => Promise<void>;
}
