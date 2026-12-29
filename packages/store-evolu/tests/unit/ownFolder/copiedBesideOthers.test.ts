import { existsSync } from "node:fs";
import { join } from "node:path";
import {
  type MeasureValue,
  measureValueSchema,
  realClock,
  type StoreFolder,
  storeFolderSchema,
  TEN_SECONDS,
} from "dalbo-facts";
import { NO_RELAY, startedIn, waitOf } from "dalbo-facts/shared-test";
import { DALBO_EVOLU, evoluFileOf, evoluKeeping } from "dalbo-store-evolu";
import { PROGRAM_LIMIT_MS, tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { evoluFolderIn } from "#src/node/files.ts";
import { AGENT_A, running } from "#tests/helpers/evoluFolder.ts";

/** Evolu's store copied as another dalbo writes it, or after one was killed: each a process of its own (slice-062b, Design 8). */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const HELPERS = join(import.meta.dirname, "..", "..", "helpers");
const storeFolder = () => storeFolderSchema.parse(tempFolder("dalbo-beside-"));
const keptWaiting = (lockWait: typeof TEN_SECONDS) =>
  evoluKeeping(DALBO_EVOLU, { relay: NO_RELAY, clock: realClock, running, lockWait });
const keptIn = keptWaiting(TEN_SECONDS);

/** Another dalbo's process, writing agent-a's database in `folder`, as many facts at a time as said. */
const writingIn = (folder: StoreFolder, atATime: "40" | "2000") =>
  startedIn(HELPERS, "writingEvolu.ts", [evoluFolderIn(folder), atATime]);

/** Whether a write of agent-a's is under way in `folder`, by the `-journal` there is till it's committed; and the waits for one to begin, and to end. */
const writesIn = async (folder: StoreFolder) => {
  const file = await evoluFileOf(evoluFolderIn(folder), AGENT_A);
  const isWriting = () => existsSync(`${String(file)}-journal`);
  const begun = () => vi.waitUntil(isWriting, { interval: 1, timeout: PROGRAM_LIMIT_MS });
  const ended = () => vi.waitUntil(() => !isWriting(), { interval: 1, timeout: PROGRAM_LIMIT_MS });
  return { isWriting, begun, ended };
};

/** How many facts the store copied to `to` has, opened from there alone. */
const factsIn = async (to: StoreFolder) => {
  await using every = await keptIn(to).everyRow();
  const rows = await every.list("sliceAdded");
  return measureValueSchema.parse(rows.length);
};

describe("a store of Evolu's copied beside another dalbo's process", () => {
  it(
    "opens each time, whole writes alone in it, copied again and again as the other writes",
    {
      tags: [
        "test-id:U-EVOLU-COPIED-BESIDE-01",
        "guarantee:store/copied-whole",
        "also-in:STORE-06",
      ],
    },
    async () => {
      // Arrange
      const [folder, ...copies] = Array.from({ length: 6 }, storeFolder);
      const from = storeFolderSchema.parse(folder);
      const writer = await writingIn(from, "40");
      const { begun, ended } = await writesIn(from);

      // Act
      for (const to of copies) {
        await begun();
        await keptIn(from).copiedTo(to);
        await ended();
      }
      await writer.release();

      // Assert: one fact first, then 40 at a time
      const counts: MeasureValue[] = [];
      for (const to of copies) {
        const facts = await factsIn(to);
        counts.push(facts);
      }
      expect(counts.map((facts) => facts % 40)).toStrictEqual(copies.map(() => 1));
      expect(new Set(counts).size).toBeGreaterThan(1);
    },
  );
});

describe("a store of Evolu's copied beside another dalbo that was killed", () => {
  it(
    "takes a killed one's -journal at the first try, what it had committed alone in the copy",
    { tags: ["test-id:U-EVOLU-COPIED-BESIDE-02", "guarantee:store/copied-whole"] },
    async () => {
      // Arrange
      const [folder, to] = [storeFolder(), storeFolder()];
      const writer = await writingIn(folder, "2000");
      const { isWriting, begun } = await writesIn(folder);
      await begun();
      await writer.kill();
      const isLeft = isWriting();

      // Act
      await keptWaiting(waitOf(0))(folder).copiedTo(to);

      // Assert
      expect(isLeft).toBe(true);
      const facts = await factsIn(to);
      expect(facts % 2000).toBe(1);
    },
  );
});
