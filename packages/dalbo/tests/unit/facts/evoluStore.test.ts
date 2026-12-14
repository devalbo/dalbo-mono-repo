import { chmod, mkdir, mkdtemp, readdir, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  DALBO_EVOLU,
  type EvoluFolder,
  evoluFolderSchema,
  openEvoluStore,
} from "../../../src/facts/evoluStore.ts";
import {
  type RelayAddress,
  relayAddressSchema,
  relayFolderSchema,
  type RunningRelay,
} from "../../../src/facts/relayAddress.ts";
import { startRelay } from "../../../src/facts/evoluRelay.ts";
import { type Agent, agentSchema } from "../../../src/facts/sliceSchema.ts";
import { STORE_FILES } from "../../../src/facts/storeWhere.ts";
import { readOnly } from "../../helpers/storeFaults.ts";
import { v1IdOf } from "../../helpers/idOf.ts";
import { V1_EVOLU } from "../../../src/facts/v1/stores.ts";
import { v1SliceFact, v1SliceUpdateFact } from "../../helpers/v1Facts.ts";
import { factStoreContract } from "../../helpers/factStoreContract.ts";
import { kindsContract } from "../../helpers/kindsContract.ts";
import { KIND_EVOLU } from "../../helpers/kindTables.ts";
import { sliceAddedFact } from "../../helpers/sliceFacts.ts";

const freshFolder = async (): Promise<EvoluFolder> =>
  evoluFolderSchema.parse(join(await mkdtemp(join(tmpdir(), "dalbo-evolu-")), STORE_FILES.evolu));

const AGENT_A = agentSchema.parse("agent-a");
const AGENT_B = agentSchema.parse("agent-b");
/** Nothing listens on port 9 (discard), so a store there is a store without a relay. */
const NO_RELAY = relayAddressSchema.parse("ws://localhost:9/");

const relay: { running?: RunningRelay } = {};
beforeAll(async () => {
  relay.running = await startRelay(
    relayFolderSchema.parse(join(await mkdtemp(join(tmpdir(), "dalbo-relay-")), STORE_FILES.relay)),
    0,
  );
});
afterAll(async () => {
  await relay.running?.stop();
});

const relayAddress = (): RelayAddress => relay.running?.address ?? NO_RELAY;

factStoreContract("evolu", async () => {
  const folder = await freshFolder();
  const open = (author: Agent) =>
    openEvoluStore(DALBO_EVOLU, { folder, author, relay: relayAddress() });
  return {
    open,
    // The whole folder, Evolu's database being encrypted: every write refused, not the type alone.
    refusing: async () => {
      await (await open(AGENT_A)).close();
      return readOnly(folder);
    },
  };
});

kindsContract("evolu", async () => {
  const folder = await freshFolder();
  return (author, lists) =>
    openEvoluStore({ ...KIND_EVOLU, lists }, { folder, author, relay: relayAddress() });
});

describe("the evolu store's folder", () => {
  it("keeps each author's secret readable by this user only", async () => {
    const folder = await freshFolder();
    await (
      await openEvoluStore(DALBO_EVOLU, { folder, author: AGENT_A, relay: relayAddress() })
    ).close();
    expect((await stat(join(folder, "authors", "agent-a.secret"))).mode & 0o777).toBe(0o600);
    expect((await stat(join(folder, "group.secret"))).mode & 0o777).toBe(0o600);
  });

  it("names each author's database after dalbo's", async () => {
    const folder = await freshFolder();
    await (
      await openEvoluStore(DALBO_EVOLU, { folder, author: AGENT_A, relay: relayAddress() })
    ).close();
    // Evolu adds the author's owner id to the name.
    expect((await readdir(folder)).filter((name) => name.endsWith(".db"))).toEqual([
      expect.stringMatching(/^dalbo-db-agent-a-[\w-]{22}\.db$/u),
    ]);
  });

  it("fails when it can't keep a secret", async () => {
    const folder = await freshFolder();
    await mkdir(join(folder, "authors"), { recursive: true });
    await chmod(join(folder, "authors"), 0o500);
    await expect(
      openEvoluStore(DALBO_EVOLU, { folder, author: AGENT_A, relay: relayAddress() }),
    ).rejects.toThrow(/EACCES/u);
    await chmod(join(folder, "authors"), 0o700);
  });
});

describe("the evolu store's syncing", () => {
  it("writes without a relay, and the facts sync once one answers", async () => {
    const folder = await freshFolder();
    const offline = await openEvoluStore(DALBO_EVOLU, {
      folder,
      author: AGENT_A,
      relay: NO_RELAY,
      syncWaitMs: 200,
    });
    expect(await offline.write([sliceAddedFact()])).toMatchObject({ written: 1, skipped: 0 });
    await offline.close();
    await (
      await openEvoluStore(DALBO_EVOLU, { folder, author: AGENT_A, relay: relayAddress() })
    ).close();
    const other = await openEvoluStore(DALBO_EVOLU, {
      folder,
      author: AGENT_B,
      relay: relayAddress(),
    });
    expect(await other.list("sliceAdded")).toHaveLength(1);
    await other.close();
  });

  it("goes back to the folder it was opened from", async () => {
    const before = process.cwd();
    await (
      await openEvoluStore(DALBO_EVOLU, {
        folder: await freshFolder(),
        author: AGENT_A,
        relay: relayAddress(),
      })
    ).close();
    expect(process.cwd()).toBe(before);
  });
});

describe("the evolu store's batch, all or none (slice-003a1, Design 3, V8)", () => {
  it("refuses a batch with a fact over maxMutationSize before its first upsert, storing none", async () => {
    const folder = await freshFolder();
    // Every kind's text has a maximum since slice-003a2a, so none of the 36 reaches Evolu's
    // 640,000 bytes; version 1's note has none, so the refusal is met through its schema. Evolu
    // packs plain text, so a million characters measure about 750,000 bytes.
    const store = await openEvoluStore(V1_EVOLU, { folder, author: AGENT_A, relay: NO_RELAY });
    const large = v1SliceUpdateFact({ note: "x".repeat(1_000_000) });
    const refused = await store.write([v1SliceFact(), large]).catch((error: unknown) => error);
    expect(await store.list("slice")).toEqual([]);
    expect(await store.list("sliceUpdate")).toEqual([]);
    // The refusal names the fact and both sizes (V20).
    expect(refused instanceof Error ? refused.message : refused).toMatch(
      new RegExp(
        `^sliceUpdate ${v1IdOf(large).slice(0, 8)} is \\d+ bytes, over Evolu's maxMutationSize \\(640000\\)$`,
        "u",
      ),
    );
    await store.close();
  });
});
