import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { parityOver } from "../../../src/adapters/parity.ts";
import { factsOver, untilStopped } from "../../../src/adapters/facts.ts";
import { type RelayAddress, relayAddressSchema } from "../../../src/facts/relayAddress.ts";
import { agentSchema } from "../../../src/facts/sliceSchema.ts";
import { type StoreFolder, storeFolderSchema } from "../../../src/facts/storeWhere.ts";
import { sliceAddedFact } from "../../helpers/sliceFacts.ts";
import { judgedAt } from "../../helpers/storeFiles.ts";
import { makeVersionOne } from "../../helpers/versionOne.ts";

type Signal = "SIGINT" | "SIGTERM";

/** A process the test signals: each listener hears its signal once. */
const stopper = () => {
  const listeners: { readonly signal: Signal; readonly listener: () => void }[] = [];
  const once = (signal: Signal, listener: () => void) => {
    listeners.push({ signal, listener });
  };
  const emit = (signal: Signal) => {
    for (const heard of listeners.filter((entry) => entry.signal === signal)) {
      heard.listener();
    }
  };
  return { once, emit };
};

const freshFolder = async (): Promise<StoreFolder> =>
  storeFolderSchema.parse(join(await mkdtemp(join(tmpdir(), "dalbo-facts-")), "store"));

describe("untilStopped", () => {
  it.each(["SIGINT", "SIGTERM"] as const)("resolves on %s", async (signal) => {
    const { once, emit } = stopper();
    const stopped = untilStopped({ once });
    emit(signal);
    await expect(stopped).resolves.toBeUndefined();
  });
});

describe("factsOver", () => {
  it("opens SQLite as dalbo-db.sqlite in the folder, making the folder", async () => {
    const store = await factsOver(stopper()).open(await judgedAt(await freshFolder()), {
      kind: "sqlite",
      author: agentSchema.parse("agent-a"),
      relay: relayAddressSchema.parse("ws://localhost:9/"),
    });
    expect(await store.write([sliceAddedFact()])).toMatchObject({ written: 1, skipped: 0 });
    await store.close();
  });

  it("opens Evolu as an author, on the relay it serves", async () => {
    const folder = await freshFolder();
    const { once, emit } = stopper();
    const facts = factsOver({ once });
    const address = await new Promise<RelayAddress>((resolve) => {
      void facts.serveRelay(folder, 0, resolve);
    });
    const store = await facts.open(await judgedAt(folder), {
      kind: "evolu",
      author: agentSchema.parse("agent-a"),
      relay: address,
    });
    expect(await store.write([sliceAddedFact()])).toMatchObject({ written: 1, skipped: 0 });
    await store.close();
    emit("SIGTERM");
  });
});

describe("factsOver, under parityOver (slice-002a2)", () => {
  it("opens parity over both, through parityOver, its facts in each (slice-002a2)", async () => {
    const folder = await freshFolder();
    const facts = parityOver(factsOver(stopper()));
    const choice = {
      author: agentSchema.parse("agent-a"),
      relay: relayAddressSchema.parse("ws://localhost:9/"),
    };
    const parity = await facts.open(await judgedAt(folder), { kind: "parity", ...choice });
    expect(await parity.write([sliceAddedFact()])).toMatchObject({ written: 1, skipped: 0 });
    await parity.close();
    for (const kind of ["sqlite", "evolu"] as const) {
      const one = await facts.open(await judgedAt(folder), { kind, ...choice });
      expect(await one.list("sliceAdded")).toHaveLength(1);
      await one.close();
    }
    expect(await facts.authorsIn(await judgedAt(folder))).toEqual(["agent-a"]);
    const reader = await facts.open(await judgedAt(folder), { kind: "reader", ...choice });
    expect(await reader.list("sliceAdded")).toHaveLength(1);
    await reader.close();
    await expect(
      factsOver(stopper()).open(await judgedAt(folder), { kind: "parity", ...choice }),
    ).rejects.toThrow("parity is opened over the stores, by parityOver");
  });
});

describe("factsOver, for facts migrate's rebuild (slice-003a2a)", () => {
  it("reads a version-1 store by its kind, each from its own file in the folder", async () => {
    const folder = await freshFolder();
    await makeVersionOne(folder, "parity", relayAddressSchema.parse("ws://localhost:9/"));
    const facts = factsOver(stopper());
    for (const store of ["sqlite", "evolu"] as const) {
      const old = await facts.readOld(folder, store);
      expect(old.slice.map(({ slice }) => slice).toSorted()).toEqual(["slice-001", "slice-002"]);
    }
    expect(facts.rebuilding(folder).at).toBe(join(folder, "dalbo-store-migrating"));
  });
});
