import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { factsOver, untilStopped } from "../../../src/adapters/facts.ts";
import type { RelayAddress } from "../../../src/facts/relay.ts";
import { agentSchema } from "../../../src/facts/sliceSchema.ts";
import { type StoreFolder, storeFolderSchema } from "../../../src/facts/storeWhere.ts";
import { sliceFact } from "../../helpers/sliceFacts.ts";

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
    const store = await factsOver(stopper()).open(await freshFolder(), {
      kind: "sqlite",
      author: null,
    });
    expect(await store.write([sliceFact()])).toEqual({ written: 1, skipped: 0 });
    await store.close();
  });

  it("opens Evolu as an author, on the relay it serves", async () => {
    const folder = await freshFolder();
    const { once, emit } = stopper();
    const facts = factsOver({ once });
    const address = await new Promise<RelayAddress>((resolve) => {
      void facts.serveRelay(folder, 0, resolve);
    });
    const store = await facts.open(folder, {
      kind: "evolu",
      author: agentSchema.parse("agent-a"),
      relay: address,
    });
    expect(await store.write([sliceFact()])).toEqual({ written: 1, skipped: 0 });
    await store.close();
    emit("SIGTERM");
  });
});
