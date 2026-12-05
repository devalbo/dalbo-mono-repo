import { chmod, mkdir, mkdtemp, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { openEvoluStore } from "../../../src/facts/evoluStore.ts";
import { type RunningRelay, startRelay } from "../../../src/facts/relay.ts";
import { factStoreContract, taskRunFact } from "../../helpers/factStoreContract.ts";

const freshDir = (): Promise<string> => mkdtemp(join(tmpdir(), "dalbo-evolu-"));

const relay: { running?: RunningRelay } = {};
beforeAll(async () => {
  relay.running = await startRelay(await freshDir(), 0);
});
afterAll(async () => {
  await relay.running?.stop();
});

const relayUrl = (): string => relay.running?.url ?? "";

factStoreContract("evolu", async () => {
  const dir = await freshDir();
  return (author) => openEvoluStore({ dir, author, relay: relayUrl() });
});

describe("the evolu store", () => {
  it("keeps each author's secret readable by this user only", async () => {
    const dir = await freshDir();
    await (await openEvoluStore({ dir, author: "agent-a", relay: relayUrl() })).close();
    expect((await stat(join(dir, "authors", "agent-a.secret"))).mode & 0o777).toBe(0o600);
    expect((await stat(join(dir, "group.secret"))).mode & 0o777).toBe(0o600);
  });

  it("fails when it can't keep a secret", async () => {
    const dir = await freshDir();
    await mkdir(join(dir, "authors"));
    await chmod(join(dir, "authors"), 0o500);
    await expect(openEvoluStore({ dir, author: "agent-a", relay: relayUrl() })).rejects.toThrow(
      /EACCES/u,
    );
    await chmod(join(dir, "authors"), 0o700);
  });

  it("writes without a relay, and the facts sync once one answers", async () => {
    const dir = await freshDir();
    const offline = await openEvoluStore({
      dir,
      author: "agent-a",
      relay: "ws://localhost:9/",
      syncWaitMs: 200,
    });
    expect(await offline.write([taskRunFact()])).toEqual({ written: 1, skipped: 0 });
    await offline.close();
    await (await openEvoluStore({ dir, author: "agent-a", relay: relayUrl() })).close();
    const other = await openEvoluStore({ dir, author: "agent-b", relay: relayUrl() });
    expect(await other.list("taskRun")).toHaveLength(1);
    await other.close();
  });

  it("goes back to the folder it was opened from", async () => {
    const before = process.cwd();
    await (await openEvoluStore({ dir: await freshDir(), author: "a", relay: relayUrl() })).close();
    expect(process.cwd()).toBe(before);
  });
});
