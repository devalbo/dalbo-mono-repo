import { addNumbered, ALONE, numbered, namesIn } from "#tests/helpers/readThenWrite/numbered.ts";
import { commanded } from "#tests/helpers/readThenWrite/commanded.ts";
import { AGENT_A, SHORT, REAL_STORES, staged } from "#tests/helpers/readThenWrite/stage.ts";
import { counted, DONE, LOCKED, NONE, ONE } from "#tests/helpers/readThenWrite/told.ts";
import { describe, expect, it, vi } from "vitest";
import { idOf, sliceAddedFact } from "dalbo-facts/shared-test";
import type { ShownWords } from "dalbo-brands";
import { TEN_SECONDS } from "dalbo-facts";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";

/** What a command has the lock for, and what it takes and gives back once it has it (slice-033c, Designs 2 and 6). */

// Its tests start another dalbo.
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

describe.each(REAL_STORES)("%s: while it decides and writes", (kind) => {
  it(
    "holds another's write off, and lets it in once it has written",
    { tags: ["test-id:I-HOLDING-01", "guarantee:store/one-writer-at-a-time"] },
    async () => {
      // Arrange
      await using stage = await staged(kind);
      const impatient = await stage.other(SHORT);
      const patient = await stage.other(TEN_SECONDS);
      const waiting: Promise<ShownWords>[] = [];
      const said: ShownWords[] = [];

      // Act
      await addNumbered(stage.store, {
        ...ALONE,
        underTheLock: async () => {
          const how = await impatient.does("add");
          said.push(how);
          const { ended } = await patient.begin("add");
          waiting.push(ended);
        },
      });
      const after = await Promise.all(waiting);
      const names = await namesIn(stage.store);

      // Assert
      expect(said).toStrictEqual([LOCKED]);
      expect(after).toStrictEqual([DONE]);
      expect(names).toStrictEqual(["number 1", "number 2"]);
    },
  );
});

describe.each(REAL_STORES)("%s: a row's time", (kind) => {
  it(
    "is taken once it has the lock, after what it worked out before",
    { tags: ["test-id:I-HOLDING-02", "guarantee:store/one-writer-at-a-time"] },
    async () => {
      // Arrange
      await using stage = await staged(kind);
      const worked = [Date.now()];

      // Act
      const { answer } = await stage.store.readThenWrite({
        begins: "now",
        first: () => Promise.resolve(null),
        kinds: ["sliceAdded"],
        before: async () => {
          await new Promise((resolve) => {
            setTimeout(resolve, 5);
          });
          worked.push(Date.now());
          return { is: "hold", found: null };
        },
        decide: (...[, { at }]) => Promise.resolve({ facts: null, answer: Date.parse(at) }),
      });

      // Assert
      expect(answer).toBeGreaterThanOrEqual(Math.max(...worked));
    },
  );
});

describe.each(REAL_STORES)("%s: a row's time, where it had to wait for the lock", (kind) => {
  it(
    "is taken once it has it, after what whoever had it wrote",
    { tags: ["test-id:I-HOLDING-03", "guarantee:store/one-writer-at-a-time"] },
    async () => {
      // Arrange
      await using stage = await staged(kind);
      const other = await stage.other(TEN_SECONDS);
      const had: ReturnType<typeof Date.parse>[] = [];
      const store = commanded({
        ...stage.store,
        exclusive: async <R>(body: () => Promise<R>): Promise<R> => {
          await other.does("add");
          await new Promise((resolve) => {
            setTimeout(resolve, 5);
          });
          had.push(Date.now());
          return stage.store.exclusive(body);
        },
      });

      // Act
      const { answer } = await store.readThenWrite({
        begins: "now",
        first: () => Promise.resolve(null),
        kinds: ["sliceAdded"],
        before: () => Promise.resolve({ is: "hold", found: null }),
        decide: (...[, { at }]) => Promise.resolve({ facts: null, answer: Date.parse(at) }),
      });

      // Assert
      expect(had).toHaveLength(1);
      expect(answer).toBeGreaterThanOrEqual(Math.max(...had));
    },
  );
});

describe.each(REAL_STORES)("%s: what it wrote", (kind) => {
  it(
    "is given back, and is there",
    { tags: ["test-id:I-HOLDING-04", "guarantee:store/others-seen"] },
    async () => {
      // Arrange
      await using stage = await staged(kind);
      const fact = sliceAddedFact({ sliceName: numbered(NONE) });
      const id = idOf(fact, AGENT_A);

      // Act
      const { written } = await addNumbered(stage.store, ALONE);
      const other = await stage.other(TEN_SECONDS);
      const seen = await other.does("read");

      // Assert
      expect(written).toStrictEqual({ written: 1, skipped: 0, ids: new Set([id]) });
      expect(seen).toBe(counted(ONE));
    },
  );
});
