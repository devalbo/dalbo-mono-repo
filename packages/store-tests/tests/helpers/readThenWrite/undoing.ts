import { type DalboFacts, FACTS, type FactId, type FactStore } from "dalbo-facts";
import { memoryStore, type Row } from "dalbo-facts/shared-test";
import { type JsonPath, jsonPathSchema } from "dalbo-store-json";
import { JSON_ROOT, type JsonStorage } from "dalbo-store-json/shared-test";
import { combining, partsBy, saidAs, sqliteInMemory } from "dalbo/shared-test";
import { devParityStore } from "dalbo-store-combined";
import { vi } from "vitest";
import { pageless } from "#tests/helpers/readThenWrite/inMemory.ts";
import { AGENT_A } from "#tests/helpers/readThenWrite/stage.ts";

/** All three together, the JSON store's journal a real one over files in memory: what its undo leaves, wherever it stops (slice-003a3, chosen 1). */

/** The JSON store's journal, there while a write is under way. */
export const JOURNAL: JsonPath = jsonPathSchema.parse(`${JSON_ROOT}/store/journal.jsonl`);

export interface Undoing {
  readonly parity: FactStore<DalboFacts>;
  readonly storage: JsonStorage;
  /** The JSON store's file operations, which a test stops. */
  readonly files: ReturnType<JsonStorage["last"]>;
  /** Asked as Evolu is asked to write: it refuses where this throws. */
  readonly atEvolu: ReturnType<typeof vi.fn<() => Promise<void>>>;
}

export const undoing = async (): Promise<Undoing> => {
  const storage = pageless();
  const json = await storage.open(AGENT_A);
  const atEvolu = vi.fn<() => Promise<void>>().mockResolvedValue();
  const evolu = memoryStore(
    { facts: FACTS, rows: new Map<FactId, Row<DalboFacts>>() },
    AGENT_A,
    {},
  );
  const parts = partsBy({
    sqlite: sqliteInMemory(new Map<FactId, Row<DalboFacts>>(), AGENT_A),
    evolu: {
      ...saidAs("evolu", evolu),
      write: (facts) => atEvolu().then(() => evolu.write(facts)),
    },
    json,
  });
  const parity = devParityStore(parts, combining());
  return { parity, storage, files: storage.last(), atEvolu };
};
