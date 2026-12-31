import { commanded } from "#tests/helpers/readThenWrite/commanded.ts";
import { AGENT_A, AGENT_B } from "#tests/helpers/readThenWrite/stage.ts";
import { type DalboFacts, FACTS, type FactId } from "dalbo-facts";
import { memoryStore, type Row } from "dalbo-facts/shared-test";
import { combining, partsBy, saidAs, sqliteInMemory } from "dalbo/shared-test";
import { devParityStore } from "dalbo-store-combined";
import type { Opened } from "#tests/helpers/readThenWrite/numbered.ts";
import { pageless } from "#tests/helpers/readThenWrite/inMemory.ts";
import { vi } from "vitest";

/** All three stores in memory, two dalbos on them, and Evolu refusing what one writes once the JSON store has it (slice-033c, Design 11). */

export interface Refusing {
  /** Its writes are refused by Evolu, but only once the other has looked and has asked for the lock, or has ended. */
  readonly refused: Opened;
  readonly looks: Opened;
  /** Run as Evolu is asked to write: the JSON store has the rows then. */
  readonly meanwhile: (looking: () => Promise<void>) => void;
}

export const refusingInMemory = async (): Promise<Refusing> => {
  const storage = pageless();
  const sqlite = new Map<FactId, Row<DalboFacts>>();
  const evolu = new Map<FactId, Row<DalboFacts>>();
  const looking = vi.fn<() => Promise<void>>();
  const evolus = saidAs("evolu", memoryStore({ facts: FACTS, rows: evolu }, AGENT_A, {}));
  const written = await storage.open(AGENT_A);
  const refused = devParityStore(
    partsBy({
      sqlite: sqliteInMemory(sqlite, AGENT_A),
      evolu: {
        ...evolus,
        write: async () => {
          const { promise: asked, resolve } = Promise.withResolvers<null>();
          const { tryTake } = storage.lock.port;
          vi.spyOn(storage.lock.port, "tryTake").mockImplementation((folder) => {
            resolve(null);
            return tryTake(folder);
          });
          await Promise.race([asked, looking()]);
          throw new Error("disk full");
        },
      },
      json: written,
    }),
    combining(),
  );
  const read = await storage.open(AGENT_B);
  const others = saidAs("evolu", memoryStore({ facts: FACTS, rows: evolu }, AGENT_B, {}));
  const looks = devParityStore(
    partsBy({ sqlite: sqliteInMemory(sqlite, AGENT_B), evolu: others, json: read }),
    combining(),
  );
  return {
    refused: commanded(refused),
    looks: commanded(looks),
    meanwhile: (does) => {
      looking.mockImplementation(does);
    },
  };
};
