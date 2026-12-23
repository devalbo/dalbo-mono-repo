import { NODE_TIMING, kindsContract, wsAt } from "dalbo-facts/shared-test";
import { join } from "node:path";
import { devParityStore } from "../../../src/facts/devParityStore.ts";
import { DALBO_EVOLU, evoluFolderSchema, openEvoluStore } from "../../../src/facts/evoluStore.ts";
import { relayAddressSchema, TEN_SECONDS, realClock } from "dalbo-facts";
import {
  DALBO_SQLITE,
  makeSqliteStore,
  openSqliteStore,
  sqliteFileSchema,
} from "dalbo-store-sqlite";
import { tempFolder } from "dalbo-vitest-preset";
import { nodeProcesses } from "../../../src/adapters/node.ts";

/** The 36 kinds in the pair (slice-003a2a, part 4); in each store, by its own package. */

/** Nothing listens on port 9 (discard): each author's database keeps its own writes. */
const NO_RELAY = relayAddressSchema.parse(wsAt("localhost:9/"));

kindsContract("DevParityStore", () => {
  const folder = tempFolder("dalbo-pair-");
  const file = sqliteFileSchema.parse(join(folder, "dalbo-db.sqlite"));
  makeSqliteStore(DALBO_SQLITE, file, TEN_SECONDS, NODE_TIMING);
  const evolu = evoluFolderSchema.parse(join(folder, "dalbo-db-evolu"));
  return Promise.resolve(async (author, lists) =>
    devParityStore({
      sqlite: openSqliteStore({ ...DALBO_SQLITE, lists }, file, author, TEN_SECONDS, NODE_TIMING),
      evolu: await openEvoluStore(
        { ...DALBO_EVOLU, lists },
        {
          folder: evolu,
          author,
          relay: NO_RELAY,
          clock: realClock,
          running: nodeProcesses.running,
        },
      ),
      json: null,
    }),
  );
});
