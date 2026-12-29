import { join } from "node:path";
import { tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { evoluFolderSchema } from "#src/node/files.ts";
import { otherAuthorsIn } from "#src/otherAuthors.ts";
import { everyEvoluStore } from "#src/evoluReader.ts";
import { DALBO_EVOLU, openEvoluStore } from "#src/evoluStore.ts";
import {
  relayAddressSchema,
  type DalboFacts,
  type FactId,
  FACTS,
  type Agent,
  agentSchema,
  STORE_FILES,
  realClock,
} from "dalbo-facts";
import type { OtherAuthors } from "#src/given.ts";
import { memoryStore, type Row, wsAt, sliceAddedFact } from "dalbo-facts/shared-test";

/** The other authors' databases, looked for at each list (slice-033, Design 4; cases 4, 5 and 15). */

const VK7 = agentSchema.parse("cl-vk7");
const RV1 = agentSchema.parse("cl-rv1");
const databaseOf = (author: Agent) =>
  memoryStore(FACTS, new Map<FactId, Row<DalboFacts>>(), author);

/** Another author, there once told, whose open can be made to fail; what was opened and closed, kept. */
const arriving = () => {
  const theirs = databaseOf(RV1);
  const log: `${"opened" | "closed"} ${Agent}`[] = [];
  const is = { there: false, fails: false };
  const others: OtherAuthors = {
    now: () => Promise.resolve(is.there ? [RV1] : []),
    opened: (author) => {
      log.push(`opened ${author}`);
      if (is.fails) return Promise.reject(new Error("a database that can't be read"));
      const closed = () => {
        log.push(`closed ${author}`);
        return Promise.resolve();
      };
      return Promise.resolve({ ...theirs, [Symbol.asyncDispose]: closed });
    },
  };
  return { theirs, log, is, others };
};

describe("an author who first writes while a store is open", () => {
  it(
    "is read by the next list, opened once by two at once, and closed once with the store",
    { tags: ["test-id:U-EVOLU-OTHERS-01", "guarantee:store/others-seen"] },
    async () => {
      // Arrange
      const { theirs, log, is, others } = arriving();
      const store = everyEvoluStore(databaseOf(VK7), others);

      // Act, Assert
      await expect(store.list("sliceAdded")).resolves.toStrictEqual([]);

      // Arrange
      await theirs.write([sliceAddedFact()]);
      is.there = true;

      // Act
      const lists = await Promise.all([store.list("sliceAdded"), store.list("sliceAdded")]);

      // Assert
      expect(lists.map((rows) => rows.length)).toStrictEqual([1, 1]);

      // Act, Assert
      await expect(store.list("sliceStateSet")).resolves.toStrictEqual([]);

      // Act
      await store[Symbol.asyncDispose]();

      // Assert
      expect(log).toStrictEqual(["opened cl-rv1", "closed cl-rv1"]);
    },
  );
});

describe("an author whose database can't be opened", () => {
  it(
    "is said when their database can't be opened, and tried again by the next list",
    { tags: ["test-id:U-EVOLU-OTHERS-02", "guarantee:store/trouble-names-the-store"] },
    async () => {
      // Arrange
      const { theirs, log, is, others } = arriving();
      await theirs.write([sliceAddedFact()]);
      is.there = true;
      is.fails = true;
      const store = everyEvoluStore(databaseOf(VK7), others);

      // Act, Assert
      await expect(store.list("sliceAdded")).rejects.toThrow("can't be read");

      // Arrange
      is.fails = false;

      // Act, Assert
      await expect(store.list("sliceAdded")).resolves.toHaveLength(1);

      // Act
      await store[Symbol.asyncDispose]();

      // Assert
      expect(log).toStrictEqual(["opened cl-rv1", "opened cl-rv1", "closed cl-rv1"]);
    },
  );
});

describe("the other authors in a real folder (C15)", () => {
  it(
    "are those with a database there now, never the runner, each opened to read",
    { tags: ["test-id:U-EVOLU-OTHERS-03"] },
    async () => {
      // Arrange
      const folder = evoluFolderSchema.parse(join(tempFolder("dalbo-others-"), STORE_FILES.evolu));
      const as = (author: Agent) =>
        openEvoluStore(DALBO_EVOLU, {
          folder,
          author,
          relay: relayAddressSchema.parse(wsAt("localhost:9/")),
          clock: realClock,
          running: () => Promise.resolve(true),
        });
      const own = await as(VK7);
      const others = otherAuthorsIn(DALBO_EVOLU, folder, VK7);

      // Act, Assert
      await expect(others.now()).resolves.toStrictEqual([]);

      // Arrange
      const store = everyEvoluStore(own, others);
      const theirs = await as(RV1);
      await theirs.write([sliceAddedFact()]);
      await theirs[Symbol.asyncDispose]();

      // Act, Assert
      await expect(others.now()).resolves.toStrictEqual([RV1]);
      const rows = await store.list("sliceAdded");
      expect(rows.map(({ author }) => author)).toStrictEqual([RV1]);
      await store[Symbol.asyncDispose]();
    },
  );
});
