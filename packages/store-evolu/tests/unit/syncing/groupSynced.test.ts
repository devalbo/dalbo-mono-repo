import {
  createAppOwner,
  createIdFromString,
  createOwnerSecret,
  createRandomBytes,
  createSharedOwner,
  Millis,
  Name,
  RelayUrl,
} from "@evolu/common";
import type { SyncConnection, SyncRoute, SyncState } from "@evolu/common/local-first";
import { durationMsSchema } from "dalbo-facts";
import { NO_RELAY, steppedClock } from "dalbo-facts/shared-test";
import { describe, expect, it, vi } from "vitest";
import { groupSynced } from "#src/syncing/groupSynced.ts";

/** What a store takes for its group synced, by the state Evolu gives, which every store in the process shares. */

type App = Parameters<typeof groupSynced>[0];
const WAIT = durationMsSchema.parse(5);
const random = { randomBytes: createRandomBytes() };
const GROUP = createSharedOwner(createOwnerSecret(random));
const NAME = Name.orThrow(`dalbo-db-${createAppOwner(createOwnerSecret(random)).id}`);
const AT = Millis.orThrow(1000);
const OPEN: SyncConnection = { type: "Open", openedAt: AT, error: null };
const LOST: SyncConnection = {
  type: "Disconnected",
  disconnectedAt: AT,
  openedAt: AT,
  error: null,
};
const ITS_ID = createIdFromString<"SyncTransport">("one");
const COMPLETE: SyncRoute = {
  type: "Complete",
  transportId: ITS_ID,
  completeAt: AT,
  lastSentAt: AT,
  lastReceivedAt: null,
};
const PENDING: SyncRoute = {
  type: "Pending",
  transportId: ITS_ID,
  failure: null,
  skippedError: null,
  completeAt: null,
  lastSentAt: null,
  lastReceivedAt: null,
};

const stateOf = (connection: SyncConnection, route: SyncRoute): SyncState => ({
  transports: [{ type: "WebSocket", id: ITS_ID, label: RelayUrl.orThrow(NO_RELAY), connection }],
  tenants: [
    {
      type: "Active",
      name: NAME,
      owners: [{ type: "Writable", ownerId: GROUP.id, routes: [route] }],
    },
  ],
});
const SYNCED = stateOf(OPEN, COMPLETE);
const SYNCING = stateOf(OPEN, PENDING);
const DISCONNECTED = stateOf(LOST, PENDING);

/** A group whose state is `first` as it's asked for, and each of `then` after. */
const askedOf = (first: SyncState | null) => {
  const listeners = new Set<() => void>();
  const its = { state: first };
  const app: App = {
    evolu: {
      name: NAME,
      useOwner: vi.fn<App["evolu"]["useOwner"]>(),
      requestSync: vi.fn<App["evolu"]["requestSync"]>(),
    },
    deps: {
      syncState: {
        get: () => its.state,
        subscribe: (listener) => {
          listeners.add(listener);
          return () => {
            listeners.delete(listener);
          };
        },
      },
    },
    group: GROUP,
  };
  const clock = steppedClock(0);
  const never = new Promise<"done">(() => {});
  const group = groupSynced(app, { relay: NO_RELAY, clock, syncWaitMs: WAIT }, never);
  const becomes = (state: SyncState) => {
    its.state = state;
    for (const listener of listeners) listener();
  };
  return { ...group, becomes, clock, asked: app.evolu };
};

describe("a group asked to sync", () => {
  it("is given to Evolu with the relay once, and asked for each time", () => {
    // Arrange
    const { synced, asked } = askedOf(SYNCED);

    // Act
    void synced();
    void synced();

    // Assert
    expect(asked.useOwner).toHaveBeenCalledTimes(1);
    expect(asked.useOwner).toHaveBeenCalledWith(GROUP, { transports: [expect.anything()] });
    expect(asked.requestSync).toHaveBeenCalledTimes(2);
    expect(asked.requestSync).toHaveBeenLastCalledWith(GROUP.id);
  });

  it.each([
    ["it's synced after", SYNCING, [SYNCED], "done"],
    ["a synced from before is said again", SYNCED, [SYNCED], "done"],
    ["the relay is lost after", SYNCING, [DISCONNECTED], "done"],
    ["the relay was lost before", DISCONNECTED, [], "done"],
    ["it was synced before, and nothing's said since", SYNCED, [], "timed out"],
    ["it only goes on syncing", SYNCING, [SYNCING], "timed out"],
    ["nothing's known of it", null, [], "timed out"],
  ])("where %s", async (_name, first, then, how) => {
    // Arrange
    const { synced, becomes, clock } = askedOf(first);

    // Act
    const waiting = synced();
    for (const state of then) becomes(state);
    await clock.sleep(WAIT);

    // Assert
    await expect(waiting).resolves.toBe(how);
  });

  it("is refused as the store opens, where the relay is reached and only an old synced is there", async () => {
    // Arrange
    const { reached, clock } = askedOf(SYNCED);

    // Act
    const [opening] = await Promise.allSettled([reached(), clock.sleep(WAIT)]);

    // Assert
    expect(opening).toMatchObject({ status: "rejected", reason: { name: "RelaySyncSlowError" } });
  });
});
