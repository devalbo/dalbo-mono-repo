import { createOwnerWebSocketTransport, RelayUrl, type SharedOwner } from "@evolu/common";
import {
  relaySyncStateToStatus,
  type SyncState,
  syncStateToRelaySyncStates,
} from "@evolu/common/local-first";
import { durationMsSchema, lockWaitMsSchema } from "dalbo-facts";
import { syncsAtSchema, RelaySyncSlowError } from "dalbo-store-interface";
import type { FactsEvolu } from "#src/evoluTables.ts";
import type { WorkerWatch } from "#src/faults/workerFaults.ts";
import type { EvoluStoreGiven } from "#src/given.ts";
import { type TimedWait, type Waited, waitFor, type Watched } from "./waitFor.ts";

/** An Evolu store's group, synced by its relay: asked for, waited for, and refused where the relay is reached and says nothing. */

/** How long a store waits for the relay before it reads, or before it closes after a write. */
const SYNC_WAIT_MS = durationMsSchema.parse(5000);

/** The group that's synced, and the app it's synced by. */
interface SyncedGroup {
  readonly evolu: Pick<FactsEvolu, "name" | "useOwner" | "requestSync">;
  readonly group: SharedOwner;
}
interface Synced extends SyncedGroup {
  readonly deps: { readonly syncState: Watched<SyncState | null> };
}

/** This relay's status for the group: syncing, synced, unreachable, or failed. */
const relayStatus = (state: SyncState | null, { evolu, group }: SyncedGroup, url: RelayUrl) =>
  syncStateToRelaySyncStates(state, evolu.name, group.id)
    .filter(({ transport }) => transport.label === url)
    .map((relay) => relaySyncStateToStatus(relay))[0]?.type;

/**
 * Whether this relay's connection is open, `Open`, as against still `Connecting` or gone. Evolu
 * says `Syncing` for both of the first two (`relaySyncStateToStatus`), so a wait timed out is a relay
 * reached and silent only when its connection is open (cl-rp1 msg 97).
 */
const connected = (
  state: SyncState | null,
  { evolu, group }: SyncedGroup,
  url: RelayUrl,
): boolean =>
  syncStateToRelaySyncStates(state, evolu.name, group.id)
    .filter(({ transport }) => transport.label === url)
    .some(({ transport }) => transport.connection.type === "Open");

type Status = ReturnType<typeof relaySyncStateToStatus>["type"] | "";
const OFFLINE: ReadonlySet<Status> = new Set<Status>(["Disconnected", "Error"]);
const SETTLED: ReadonlySet<Status> = new Set<Status>(["Synced", ...OFFLINE]);

/** A wait for the relay, that ends as done once Evolu's worker has stopped: then nothing syncs, and each call is told why. */
interface SyncWait extends TimedWait {
  readonly over: WorkerWatch["over"];
}

/**
 * Asks Evolu to sync the group, then waits until the relay answers that it's synced, the relay
 * can't be reached, or `waitMs` passes. Every store in the process shares one sync state, so a
 * "synced" already there may be an earlier store's: only one that comes after the request counts.
 * Without a relay, facts stay in this author's database and sync the next time it opens.
 */
const syncedOver =
  ({ evolu, deps, group }: Synced, url: RelayUrl, wait: SyncWait) =>
  (): Promise<Waited> => {
    const status = (state: SyncState | null) => relayStatus(state, { evolu, group }, url) ?? "";
    const waiting = waitFor(
      deps.syncState,
      {
        isDone: (state) => SETTLED.has(status(state)),
        isDoneNow: (state) => OFFLINE.has(status(state)),
      },
      wait,
    );
    evolu.requestSync(group.id);
    return Promise.race([waiting, wait.over]);
  };

/** How the group is synced: `synced` on each write and as the store closes, `reached` as it opens. */
interface GroupSynced {
  readonly synced: () => Promise<Waited>;
  readonly reached: () => Promise<void>;
}

/** The group synced by the relay `options` names, from `app`. */
export const groupSynced = (
  app: Synced,
  { relay, clock, syncWaitMs }: Pick<EvoluStoreGiven, "relay" | "clock" | "syncWaitMs">,
  over: WorkerWatch["over"],
): GroupSynced => {
  const { evolu, deps, group } = app;
  const waitMs = syncWaitMs === undefined ? SYNC_WAIT_MS : durationMsSchema.parse(syncWaitMs);
  const url = RelayUrl.orThrow(relay);
  evolu.useOwner(group, {
    transports: [createOwnerWebSocketTransport({ url, ownerId: group.id })],
  });
  const synced = syncedOver(app, url, { waitMs, clock, over });
  const reached = async (): Promise<void> => {
    // Reached and silent past the wait: refused, never read without the other authors' facts (A17);
    // a connection still being made is a relay not reached, and goes on as an unreachable one does.
    const waited = await synced();
    if (waited === "timed out" && connected(deps.syncState.get(), app, url)) {
      throw new RelaySyncSlowError({
        store: "evolu",
        at: syncsAtSchema.parse(relay),
        waitMs: lockWaitMsSchema.parse(waitMs),
      });
    }
  };
  return { synced, reached };
};
