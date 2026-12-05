import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { factsOver, untilStopped } from "../../../src/adapters/facts.ts";
import { taskRunFact } from "../../helpers/factStoreContract.ts";

type Signal = "SIGINT" | "SIGTERM";

/** A process the test signals: each listener hears its signal once. */
const stopper = () => {
  const listeners: { readonly signal: Signal; readonly listener: () => void }[] = [];
  const once = (signal: Signal, listener: () => void) => {
    listeners.push({ signal, listener });
  };
  const emitter = {
    emit: (signal: Signal) => {
      for (const heard of listeners.filter((entry) => entry.signal === signal)) {
        heard.listener();
      }
    },
  };
  return { once, emitter };
};

describe("untilStopped", () => {
  it.each(["SIGINT", "SIGTERM"] as const)("resolves on %s", async (signal) => {
    const { once, emitter } = stopper();
    const stopped = untilStopped({ once });
    emitter.emit(signal);
    await expect(stopped).resolves.toBeUndefined();
  });
});

describe("factsOver", () => {
  it("opens SQLite as a file in the folder, making the folder", async () => {
    const dir = join(await mkdtemp(join(tmpdir(), "dalbo-facts-")), "store");
    const facts = factsOver(stopper());
    const store = await facts.open(dir, { kind: "sqlite", author: null });
    expect(await store.write([taskRunFact()])).toEqual({ written: 1, skipped: 0 });
    await store.close();
  });

  it("opens Evolu as an author, on the relay it serves", async () => {
    const dir = await mkdtemp(join(tmpdir(), "dalbo-facts-"));
    const { once, emitter } = stopper();
    const facts = factsOver({ once });
    const url = await new Promise<string>((resolve) => {
      void facts.serveRelay(dir, 0, resolve);
    });
    const store = await facts.open(dir, { kind: "evolu", author: "agent-a", relay: url });
    expect(await store.write([taskRunFact()])).toEqual({ written: 1, skipped: 0 });
    await store.close();
    emitter.emit("SIGTERM");
  });

  it("opens Evolu on the default relay when none is named", async () => {
    const dir = await mkdtemp(join(tmpdir(), "dalbo-facts-"));
    const store = await factsOver(stopper()).open(dir, {
      kind: "evolu",
      author: "agent-a",
      relay: undefined,
    });
    expect(await store.list("taskRun")).toEqual([]);
    await store.close();
  });
});
