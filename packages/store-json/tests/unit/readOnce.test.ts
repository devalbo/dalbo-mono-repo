import { formatMessage } from "@optique/core/message";
import { describe, expect, it, onTestFinished, vi } from "vitest";
import { type JsonPath, jsonPathSchema } from "../../src/fileOps.ts";
import { StoreUnreadable } from "../../src/jsonRead.ts";
import { FACTS, agentSchema } from "dalbo-facts";
import { jsonStorage } from "../helpers/madeUp.ts";
import { JSON_ROOT, type JsonStorage } from "../../shared-test/index.ts";
import { sliceAddedFact } from "dalbo-facts/shared-test";

/** slice-036: a log is read each time a store lists, and checked again only when its text has changed. */

const ME = agentSchema.parse("agent-a");
const OTHER = agentSchema.parse("agent-b");
const ONE = sliceAddedFact({ sliceId: "slice-001" });
const TWO = sliceAddedFact({ sliceId: "slice-002" });
const logOf = (slice: "slice-001" | "slice-002" | "slice-003"): JsonPath =>
  jsonPathSchema.parse(`${JSON_ROOT}/store/slices/${slice}/slice.log.jsonl`);
const LOG_ONE = logOf("slice-001");
const LOG_TWO = logOf("slice-002");
const LOG_THREE = logOf("slice-003");

/** A log's text, empty where there's none. */
const textOf = ({ files }: JsonStorage, log: JsonPath) => files.get(log) ?? "";

/** A store holding slice-001, opened, and each check of a slice's row counted from here. */
const listing = async () => {
  const storage = jsonStorage();
  await (await storage.open(OTHER)).write([ONE]);
  const store = await storage.open(ME);
  onTestFinished(() => {
    vi.restoreAllMocks();
  });
  const reads = vi.spyOn(storage.last().ops, "read");
  const checks = vi.spyOn(FACTS.sliceAdded, "safeParse");
  const slices = async () => (await store.list("sliceAdded")).map(({ sliceId }) => sliceId);
  const readsOf = (path: JsonPath) => reads.mock.calls.filter(([read]) => read === path).length;
  return { storage, store, slices, checks, readsOf };
};

describe("a second list, no log changed", () => {
  it("reads every log again, and checks no row", async () => {
    const { store, slices, checks, readsOf } = await listing();
    await slices();
    const [read, checked] = [readsOf(LOG_ONE), checks.mock.calls.length];
    expect(checked).toBe(1);
    expect(await slices()).toEqual(["slice-001"]);
    await store.list("sliceStateSet");
    expect(readsOf(LOG_ONE)).toBe(read + 2);
    expect(checks).toHaveBeenCalledTimes(checked);
  });

  it("gives rows of its own, so one changed by whoever listed it isn't seen by the next", async () => {
    const { store, slices } = await listing();
    for (const row of await store.list("sliceAdded")) Reflect.set(row, "sliceId", "slice-999");
    expect(await slices()).toEqual(["slice-001"]);
  });
});

describe("a list after another dalbo has written", () => {
  it("has the row added to a log it had read, that log alone checked again", async () => {
    const { storage, slices, checks } = await listing();
    await (await storage.open(OTHER)).write([TWO]);
    await slices();
    const text = textOf(storage, LOG_ONE);
    storage.files.set(LOG_ONE, text + textOf(storage, LOG_TWO));
    checks.mockClear();
    expect(await slices()).toEqual(["slice-001", "slice-002", "slice-002"]);
    expect(checks).toHaveBeenCalledTimes(2);
  });

  it("has a changed row whose log is as long as it was", async () => {
    const { storage, slices } = await listing();
    await slices();
    const text = textOf(storage, LOG_ONE);
    storage.files.set(LOG_ONE, text.replace("slice-001", "slice-007"));
    expect(await slices()).toEqual(["slice-007"]);
  });

  it("has a new log's row, and hasn't one whose log is gone", async () => {
    const { storage, slices } = await listing();
    await slices();
    await (await storage.open(OTHER)).write([TWO]);
    expect(await slices()).toEqual(["slice-001", "slice-002"]);
    storage.files.delete(LOG_ONE);
    expect(await slices()).toEqual(["slice-002"]);
  });
});

describe("several logs, and several lists", () => {
  it("has its rows in the order the logs are found in, a changed log and a new one in their own places", async () => {
    const { storage, slices } = await listing();
    await (await storage.open(OTHER)).write([sliceAddedFact({ sliceId: "slice-003" })]);
    await slices();
    const text = textOf(storage, LOG_ONE);
    storage.files.set(LOG_ONE, text + text.replace("slice-001", "slice-009"));
    await (await storage.open(OTHER)).write([TWO]);
    // The files in memory are listed as they were added, so slice-003's goes last again, as a disk may list it.
    const three = textOf(storage, LOG_THREE);
    storage.files.delete(LOG_THREE);
    storage.files.set(LOG_THREE, three);
    const fresh = await (await storage.open(ME)).list("sliceAdded");
    expect(await slices()).toEqual(fresh.map(({ sliceId }) => sliceId));
    expect(await slices()).toEqual(["slice-001", "slice-009", "slice-002", "slice-003"]);
  });

  it("checks each row once when several kinds are listed at once", async () => {
    const { store, checks } = await listing();
    await Promise.all([
      store.list("sliceAdded"),
      store.list("sliceStateSet"),
      store.list("sliceAdded"),
    ]);
    expect(checks).toHaveBeenCalledTimes(1);
  });
});

describe("a store's own write", () => {
  it("is in its next list, and a fact it had already isn't written twice", async () => {
    const { store, slices } = await listing();
    await slices();
    expect((await store.write([TWO])).written).toBe(1);
    expect(await slices()).toEqual(["slice-001", "slice-002"]);
    expect((await store.write([TWO])).written).toBe(0);
  });
});

describe("a log that isn't right", () => {
  it("refuses every list for a line that can't be read, and none once it's put right", async () => {
    const { storage, slices } = await listing();
    await slices();
    const text = textOf(storage, LOG_ONE);
    storage.files.set(LOG_ONE, `{"type":"none"}\n${text}`);
    await expect(slices()).rejects.toThrow(StoreUnreadable);
    await expect(slices()).rejects.toThrow(StoreUnreadable);
    storage.files.set(LOG_ONE, text);
    expect(await slices()).toEqual(["slice-001"]);
  });

  it("has its torn last line told at each list, for the command to say once", async () => {
    const { storage, slices } = await listing();
    storage.files.set(LOG_ONE, `${textOf(storage, LOG_ONE)}{"torn`);
    await slices();
    await slices();
    const words = storage.said.map((each) => formatMessage(each, { quotes: false }));
    expect(words).toHaveLength(2);
    expect(new Set(words).size).toBe(1);
  });
});
