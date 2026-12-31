import {
  type DatabaseStore,
  durationMsSchema,
  type FactId,
  factIdSchema,
  type StoreFolder,
  storeFolderSchema,
} from "dalbo-facts";
import { scratchFolder } from "dalbo-facts/shared-test";
import { evoluFolderSchema } from "dalbo-store-evolu";
import { describe, expect, it } from "vitest";
import { rewriteOld } from "#src/facts/migrating/rewrite.ts";
import { allRanOver, nothing } from "#tests/helpers/older/bringing/ranOver.ts";
import { ALBO1, OLD_MESSAGES, REWRITER, VK7 } from "#tests/helpers/older/oldMessages.ts";
import { sixthHolding } from "#tests/helpers/older/oldStore.ts";
import { evoluOldAuthorMade } from "#tests/helpers/storeFiles.ts";
import { bothIn, LOGGED } from "./besideLogs.ts";

/** The JSON store beside one store in a database, and no third (slice-062h, Design 3): the scenarios have the pair and the trio. */

/** Each author's Evolu database is made by a process of its own. */
const EVOLU_LIMIT_MS = durationMsSchema.parse(60_000);

/** Every message, each in its author's database, made by a process of its own. */
const evoluHolding = async (folder: StoreFolder): Promise<void> => {
  const evolu = evoluFolderSchema.parse(`${folder}/dalbo-db-evolu`);
  await Promise.all([
    evoluOldAuthorMade(evolu, VK7, "old"),
    evoluOldAuthorMade(evolu, ALBO1, "old"),
  ]);
};

type Both = ReturnType<typeof bothIn>[number];

const idsIn = async ({ rowsFound }: Pick<Both, "rowsFound">): Promise<readonly FactId[]> => {
  const rows = await rowsFound();
  return rows.map(({ id }) => factIdSchema.parse(id)).toSorted();
};

describe("the JSON store beside one other, in one run", () => {
  it.each<{ readonly store: DatabaseStore; readonly made: (at: StoreFolder) => Promise<void> }>([
    {
      store: "sqlite",
      made: (at) => {
        sixthHolding(at, OLD_MESSAGES);
        return Promise.resolve();
      },
    },
    { store: "evolu", made: evoluHolding },
  ])(
    "leaves $store and the logs with every row of both, as today's",
    { timeout: EVOLU_LIMIT_MS },
    async (at) => {
      // Arrange
      const folder = storeFolderSchema.parse(scratchFolder().folder);
      await at.made(folder);
      const both = bothIn(folder, at.store);
      const { written } = await rewriteOld(OLD_MESSAGES, REWRITER);

      // Act
      await allRanOver(
        both,
        { before: [], kept: null, by: REWRITER },
        { keep: nothing, forget: nothing },
      );

      // Assert
      const every = [LOGGED.id, ...written.map(({ id }) => id)].toSorted();
      const held = await Promise.all(both.map((one) => idsIn(one)));
      expect(held).toStrictEqual([every, every]);
    },
  );
});
