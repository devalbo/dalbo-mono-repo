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
  startRelay,
} from "../../../src/facts/relay.ts";
import { agentSchema } from "../../../src/facts/sliceSchema.ts";
import { factStoreContract } from "../../helpers/factStoreContract.ts";
import { sliceFact } from "../../helpers/sliceFacts.ts";

const freshFolder = async (): Promise<EvoluFolder> =>
  evoluFolderSchema.parse(await mkdtemp(join(tmpdir(), "dalbo-evolu-")));

const AGENT_A = agentSchema.parse("agent-a");
const AGENT_B = agentSchema.parse("agent-b");
/** Nothing listens on port 9 (discard), so a store there is a store without a relay. */
const NO_RELAY = relayAddressSchema.parse("ws://localhost:9/");

const relay: { running?: RunningRelay } = {};
beforeAll(async () => {
  relay.running = await startRelay(
    relayFolderSchema.parse(await mkdtemp(join(tmpdir(), "dalbo-relay-"))),
    0,
  );
});
afterAll(async () => {
  await relay.running?.stop();
});

const relayAddress = (): RelayAddress => relay.running?.address ?? NO_RELAY;

factStoreContract("evolu", async () => {
  const folder = await freshFolder();
  return (author) => openEvoluStore(DALBO_EVOLU, { folder, author, relay: relayAddress() });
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
    await mkdir(join(folder, "authors"));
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
    expect(await offline.write([sliceFact()])).toMatchObject({ written: 1, skipped: 0 });
    await offline.close();
    await (
      await openEvoluStore(DALBO_EVOLU, { folder, author: AGENT_A, relay: relayAddress() })
    ).close();
    const other = await openEvoluStore(DALBO_EVOLU, {
      folder,
      author: AGENT_B,
      relay: relayAddress(),
    });
    expect(await other.list("slice")).toHaveLength(1);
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
