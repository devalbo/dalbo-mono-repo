import { JUST_BUILT } from "#src/commands/store/judged.ts";
import { After, Given, Then } from "quickpickle";
import { expect } from "vitest";
import { factsOver } from "#src/adapters/facts.ts";
import { NO_RELAY, UNNAMED, UNTOLD } from "dalbo-facts/shared-test";
import {
  realClock,
  TEN_SECONDS,
  type DalboFacts,
  type Agent,
  agentSchema,
  type DisposableStore,
  JSONL_FS,
  type SliceId,
  storeFolderSchema,
} from "dalbo-facts";
import { nodeProcesses } from "#src/adapters/node.ts";
import { parityOver } from "#src/adapters/opening/parity.ts";
import { judgedStoreOf } from "#src/facts/layout/version.ts";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { setStoreId } from "#tests/helpers/sets/setStore.ts";
import { storeOf } from "#tests/helpers/realDalbo.ts";
import { SAID_NOTHING } from "#shared-test/opening.ts";
import { NO_VERSION } from "#src/recording/conditions.ts";

/**
 * A store held open in the test's own process while the binary writes to it (slice-033's contract,
 * cases 4 and 5): opened as dalbo opens it, listed, and listed again. No relay, so a row is there
 * only by reading its author's own database, never by a sync that happened to bring it.
 */

const open = new WeakMap<Scenario, DisposableStore<DalboFacts>>();

const openOf = (world: Scenario): DisposableStore<DalboFacts> => {
  const store = open.get(world);
  if (store === undefined) throw new Error("the scenario has no store open");
  return store;
};

After(async (world: Scenario) => {
  const store = open.get(world);
  open.delete(world);
  await store?.[Symbol.asyncDispose]();
});

const slicesIn = async (store: DisposableStore<DalboFacts>): Promise<readonly SliceId[]> =>
  (await store.list("sliceAdded")).map(({ sliceId }) => sliceId);

Given(
  /^(\S+) has the store open, and has listed its slices$/u,
  async (world: Scenario, agent: Agent) => {
    const facts = parityOver(
      factsOver({
        stopper: process,
        said: SAID_NOTHING,
        lockWait: TEN_SECONDS,
        running: nodeProcesses.running,
        syncWaitMs: null,
        clock: realClock,
        lockTimes: UNTOLD,
        naming: UNNAMED,
        version: () => Promise.resolve(NO_VERSION),
      }),
    );
    const folder = storeFolderSchema.parse(storeOf(world.folder));
    const { config } = await facts.look(folder);
    if (config.is !== "read") throw new Error(`the store's config is ${config.is}`);
    const kind = setStoreId();
    if (kind === JSONL_FS) throw new Error("no check opens the JSON store alone");
    const store = await facts.open(judgedStoreOf(folder, { is: "current" }, config.config), {
      kind,
      author: agentSchema.parse(agent),
      relay: NO_RELAY,
      held: null,
      stillCurrent: JUST_BUILT,
      met: SAID_NOTHING,
    });
    open.set(world, store);
    await slicesIn(store);
  },
);

Then(/^\S+'s open store lists (slice-\d+)$/u, async (world: Scenario, slice: SliceId) => {
  expect(await slicesIn(openOf(world))).toContain(slice);
});

// As a command reads before it writes: the list inside the store's own `exclusive`.
Then(
  /^\S+'s open store lists (slice-\d+), every other writer held off$/u,
  async (world: Scenario, slice: SliceId) => {
    const store = openOf(world);
    expect(await store.exclusive(() => slicesIn(store))).toContain(slice);
  },
);
