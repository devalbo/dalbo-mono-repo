import { formatMessage } from "@optique/core/message";
import { describe, expect, it, onTestFinished, vi } from "vitest";
import { type JsonPath, jsonPathSchema } from "#src/fileOps.ts";
import { LineUnreadableError } from "dalbo-store-interface";
import { FACTS, agentSchema } from "dalbo-facts";
import { jsonStorage } from "#tests/helpers/madeUp.ts";
import { JSON_ROOT, type JsonStorage } from "#shared-test/index.ts";
import { sliceAddedFact } from "dalbo-facts/shared-test";

/** slice-036: a log is read each time a store lists, and checked again only when its text has changed. */

const ME = agentSchema.parse("agent-a");
const OTHER = agentSchema.parse("agent-b");
const ONE = sliceAddedFact({ sliceId: "slice-001" });
const TWO = sliceAddedFact({ sliceId: "slice-002" });
const THREE = sliceAddedFact({ sliceId: "slice-003" });
const logOf = (slice: "slice-001" | "slice-002" | "slice-003"): JsonPath =>
  jsonPathSchema.parse(`${JSON_ROOT}/store/slices/${slice}/slice.log.jsonl`);
const LOG_ONE = logOf("slice-001");
const LOG_THREE = logOf("slice-003");

/** A log's text, empty where there's none. */
const textOf = ({ files }: JsonStorage, log: JsonPath) => files.get(log) ?? "";

/** A store holding slice-001, opened, and each check of a slice's row counted from here. */
const listing = async () => {
  const storage = jsonStorage();
  const opened = await storage.open(OTHER);
  await opened.write([ONE]);
  const store = await storage.open(ME);
  onTestFinished(() => {
    vi.restoreAllMocks();
  });
  const reads = vi.spyOn(storage.last().ops, "read");
  const checks = vi.spyOn(FACTS.sliceAdded, "safeParse");
  const slices = async () => {
    const rows = await store.list("sliceAdded");
    return rows.map(({ sliceId }) => sliceId);
  };
  const readsOf = (path: JsonPath) => reads.mock.calls.filter(([read]) => read === path).length;
  return { storage, store, slices, checks, readsOf };
};

describe("a second list, no log changed", () => {
  it("reads every log again, and checks no row", async () => {
    // Arrange
    const { store, slices, checks, readsOf } = await listing();
    await slices();
    const [read, checked] = [readsOf(LOG_ONE), checks.mock.calls.length];

    // Assert
    expect(checked).toBe(1);

    // Act, Assert
    await expect(slices()).resolves.toStrictEqual(["slice-001"]);

    // Act
    await store.list("sliceStateSet");

    // Assert
    expect(readsOf(LOG_ONE)).toBe(read + 2);
    expect(checks).toHaveBeenCalledTimes(checked);
  });

  it("gives rows of its own, so one changed by whoever listed it isn't seen by the next", async () => {
    // Arrange
    const { store, slices } = await listing();

    // Act
    const rows = await store.list("sliceAdded");
    for (const row of rows) Reflect.set(row, "sliceId", "slice-999");

    // Assert
    await expect(slices()).resolves.toStrictEqual(["slice-001"]);
  });
});

describe("a list after another dalbo has written", () => {
  it("has the row added to a log it had read, that log alone checked again", async () => {
    // Arrange
    const { storage, slices, checks } = await listing();
    const others = await storage.open(OTHER);
    await others.write([TWO]);
    await slices();
    await others.write([THREE]);
    storage.files.set(LOG_ONE, textOf(storage, LOG_ONE) + textOf(storage, LOG_THREE));
    storage.files.delete(LOG_THREE);
    checks.mockClear();

    // Act, Assert
    await expect(slices()).resolves.toStrictEqual(["slice-001", "slice-003", "slice-002"]);
    expect(checks).toHaveBeenCalledTimes(2);
  });

  it("has a changed row whose log is as long as it was", async () => {
    // Arrange
    const { storage, slices } = await listing();
    await slices();
    const text = textOf(storage, LOG_ONE);
    storage.files.set(LOG_ONE, text.replace("slice-001", "slice-007"));

    // Act, Assert
    await expect(slices()).resolves.toStrictEqual(["slice-007"]);
  });

  it("has a new log's row, and hasn't one whose log is gone", async () => {
    // Arrange
    const { storage, slices } = await listing();
    await slices();
    const opened = await storage.open(OTHER);
    await opened.write([TWO]);

    // Act, Assert
    await expect(slices()).resolves.toStrictEqual(["slice-001", "slice-002"]);

    // Arrange
    storage.files.delete(LOG_ONE);

    // Act, Assert
    await expect(slices()).resolves.toStrictEqual(["slice-002"]);
  });
});

describe("several logs, and several lists", () => {
  it("has its rows in the order the logs are found in, a changed log and a new one in their own places", async () => {
    // Arrange
    const { storage, slices } = await listing();
    const opened = await storage.open(OTHER);
    await opened.write([sliceAddedFact({ sliceId: "slice-003" })]);
    await slices();
    const text = textOf(storage, LOG_ONE);
    storage.files.set(LOG_ONE, text + text.replace("slice-001", "slice-009"));
    const later = await storage.open(OTHER);
    await later.write([TWO]);
    // The files in memory are listed as they were added, so slice-003's goes last again, as a disk may list it.
    const three = textOf(storage, LOG_THREE);
    storage.files.delete(LOG_THREE);
    storage.files.set(LOG_THREE, three);
    const mine = await storage.open(ME);
    const fresh = await mine.list("sliceAdded");

    // Act, Assert
    await expect(slices()).resolves.toStrictEqual(fresh.map(({ sliceId }) => sliceId));
    await expect(slices()).resolves.toStrictEqual([
      "slice-001",
      "slice-009",
      "slice-002",
      "slice-003",
    ]);
  });

  it("checks each row once when several kinds are listed at once", async () => {
    // Arrange
    const { store, checks } = await listing();

    // Act
    await Promise.all([
      store.list("sliceAdded"),
      store.list("sliceStateSet"),
      store.list("sliceAdded"),
    ]);

    // Assert
    expect(checks).toHaveBeenCalledTimes(1);
  });
});

describe("a store's own write", () => {
  it("is in its next list, and a fact it had already isn't written twice", async () => {
    // Arrange
    const { store, slices } = await listing();
    await slices();

    // Act, Assert
    const written = await store.write([TWO]);
    expect(written.written).toBe(1);
    await expect(slices()).resolves.toStrictEqual(["slice-001", "slice-002"]);
    const again = await store.write([TWO]);
    expect(again.written).toBe(0);
  });
});

describe("a log that isn't right", () => {
  it("refuses every list for a line that can't be read, and none once it's put right", async () => {
    // Arrange
    const { storage, slices } = await listing();
    await slices();
    const text = textOf(storage, LOG_ONE);
    storage.files.set(LOG_ONE, `{"type":"none"}\n${text}`);

    // Act, Assert
    await expect(slices()).rejects.toThrow(LineUnreadableError);
    await expect(slices()).rejects.toThrow(LineUnreadableError);

    // Arrange
    storage.files.set(LOG_ONE, text);

    // Act, Assert
    await expect(slices()).resolves.toStrictEqual(["slice-001"]);
  });

  it("has its torn last line told at each list, for the command to say once", async () => {
    // Arrange
    const { storage, slices } = await listing();
    storage.files.set(LOG_ONE, `${textOf(storage, LOG_ONE)}{"torn`);

    // Act
    await slices();
    await slices();
    const words = storage.said.map((each) => formatMessage(each, { quotes: false }));

    // Assert
    expect(words).toHaveLength(2);
    expect(new Set(words).size).toBe(1);
  });
});
