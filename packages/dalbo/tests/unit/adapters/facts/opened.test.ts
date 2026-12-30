import { describe, expect, it } from "vitest";
import { durationMsSchema, type RelayAddress } from "dalbo-facts";
import { sliceAddedFact } from "dalbo-facts/shared-test";
import { factsOver, untilStopped } from "#src/adapters/facts.ts";
import { judgedAt } from "#tests/helpers/storeFiles.ts";
import { factsGiven } from "#shared-test/opening.ts";
import { freshFolder, JSON_CHOICE, realFacts, stopper } from "./given.ts";

const SIGNALS: readonly ("SIGINT" | "SIGTERM")[] = ["SIGINT", "SIGTERM"];

describe("untilStopped", () => {
  it.each(SIGNALS)("resolves on %s", async (signal) => {
    // Arrange
    const { once, emit } = stopper();

    // Act
    const stopped = untilStopped({ once });
    emit(signal);

    // Assert
    await expect(stopped).resolves.toBeUndefined();
  });
});

describe("factsOver", () => {
  it("opens SQLite as dalbo-db.sqlite in the folder, making the folder", async () => {
    // Arrange
    const judged = await judgedAt(freshFolder());
    const store = await realFacts().open(judged, { ...JSON_CHOICE, kind: "sqlite" });

    // Act, Assert
    await expect(store.write([sliceAddedFact({})])).resolves.toMatchObject({
      written: 1,
      skipped: 0,
    });
    await store[Symbol.asyncDispose]();
  });

  it("opens Evolu with a test's wait for its relay, given one (slice-022a, A17)", async () => {
    // Arrange
    const syncWaitMs = durationMsSchema.parse(300);
    const facts = factsOver(factsGiven({ stopper: stopper(), syncWaitMs }));
    const judged = await judgedAt(freshFolder());
    const store = await facts.open(judged, { ...JSON_CHOICE, kind: "evolu" });

    // Act, Assert
    await expect(store.list("sliceAdded")).resolves.toStrictEqual([]);
    await store[Symbol.asyncDispose]();
  });

  it("opens Evolu as an author, on the relay it serves", async () => {
    // Arrange
    const folder = freshFolder();
    const { once, emit } = stopper();
    const facts = factsOver(factsGiven({ stopper: { once } }));
    const address = await new Promise<RelayAddress>((resolve) => {
      void facts.serveRelay(folder, 0, resolve);
    });
    const judged = await judgedAt(folder);
    const store = await facts.open(judged, { ...JSON_CHOICE, kind: "evolu", relay: address });

    // Act, Assert
    await expect(store.write([sliceAddedFact({})])).resolves.toMatchObject({
      written: 1,
      skipped: 0,
    });
    await store[Symbol.asyncDispose]();
    emit("SIGTERM");
  });
});
