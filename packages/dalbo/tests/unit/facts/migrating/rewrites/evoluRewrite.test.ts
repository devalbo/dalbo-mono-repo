import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  evoluAuthorsIn,
  type EvoluFolder,
  evoluFolderSchema,
  openEvoluReader,
} from "dalbo-store-evolu";
import { OLDER_TABLES } from "#src/adapters/node/kept/evoluIn.ts";
import { OLD_FACTS, rewriteOld } from "#src/facts/migrating/rewrite.ts";
import {
  type Agent,
  durationMsSchema,
  type FactId,
  type Rewrite,
  type StoreFolder,
  storeFolderSchema,
} from "dalbo-facts";
import { ALBO1, OLD_MESSAGES, REWRITER, VK7 } from "#tests/helpers/older/oldMessages.ts";
import { broughtUp } from "#tests/helpers/older/oldStore.ts";
import { evoluOldAuthorMade } from "#tests/helpers/storeFiles.ts";
import { scratchFolder } from "dalbo-facts/shared-test";

/**
 * Evolu's older dalbo's rows rewritten in place, at its bring-up (slice-012c, R8: devalbo, "In
 * place, behind backup"): every author's database read, then in each, the old rows it holds marked
 * deleted and its author's rewritten rows written in one batch, the `migrated` labels in the
 * runner's; a rerun finding none. Each database is made in a process of its own, as an older
 * dalbo made it (`evoluAuthor.ts`).
 */

/** A store folder of a test's own, empty. */
const storeFolder = () => storeFolderSchema.parse(scratchFolder().folder);

/** Evolu's folder in the store's. */
const evoluIn = (folder: StoreFolder) => evoluFolderSchema.parse(join(folder, "dalbo-db-evolu"));

/** Evolu's store with the kinds an older dalbo had, and each of them by name. */
const OLDER = { facts: OLD_FACTS, tables: OLDER_TABLES };
const EVERY_KIND = Object.keys(OLD_FACTS).filter(
  (name): name is keyof typeof OLD_FACTS => name in OLD_FACTS,
);

/** The ids each author's database holds now, by author, sorted. */
const heldIn = async (evolu: EvoluFolder) => {
  const held = new Map<Agent, readonly FactId[]>();
  const authors = await evoluAuthorsIn(evolu);
  for (const author of authors) {
    await using store = await openEvoluReader(OLDER, { folder: evolu, author });
    const lists = await Promise.all(EVERY_KIND.map((type) => store.idsOf(type)));
    held.set(author, lists.flatMap((ids) => [...ids]).toSorted());
  }
  return held;
};

/** The ids of `rows` by `author`, sorted. */
const idsBy = (rows: Rewrite["written"], author: Agent) =>
  rows
    .filter((row) => row.author === author)
    .map(({ id }) => id)
    .toSorted();

/** Real Evolu databases, a helper process each: up to 13 s a test in a full check, so a minute's limit. */
const EVOLU_TIMEOUT_MS = durationMsSchema.parse(60_000);

describe(
  "Evolu's older dalbo's rows rewritten in place (slice-012c, R8)",
  { timeout: EVOLU_TIMEOUT_MS },
  () => {
    it("leaves each author's rewritten rows in their own database, the labels in the runner's", async () => {
      // Arrange
      const folder = storeFolder();
      const evolu = evoluIn(folder);
      await evoluOldAuthorMade(evolu, VK7, "old");
      await evoluOldAuthorMade(evolu, ALBO1, "old");
      const expected = await rewriteOld(OLD_MESSAGES, REWRITER);

      // Act
      const up = await broughtUp(folder, "evolu");

      // Assert
      expect(up.ids).toStrictEqual(expected.ids);
      expect(up.authors.toSorted()).toStrictEqual([ALBO1, REWRITER.runner, VK7].toSorted());
      const authors = [VK7, ALBO1, REWRITER.runner];
      const held = await heldIn(evolu);
      expect(held).toStrictEqual(
        new Map(authors.map((author) => [author, idsBy(expected.written, author)])),
      );
    });

    it("finds nothing to rewrite at a rerun, this dalbo's messages read as its own", async () => {
      // Arrange
      const folder = storeFolder();
      const evolu = evoluIn(folder);
      await evoluOldAuthorMade(evolu, VK7, "old");
      await broughtUp(folder, "evolu");

      // Act, Assert
      const outcome = await broughtUp(folder, "evolu");
      expect(outcome.ids.size).toBe(0);
    });
  },
);

describe(
  "Evolu's older rows held from a sync, rewritten in place (slice-012c, R8)",
  { timeout: EVOLU_TIMEOUT_MS },
  () => {
    it("marks deleted each old row a database holds from a sync, every author's written once", async () => {
      // Arrange
      const folder = storeFolder();
      const evolu = evoluIn(folder);
      await evoluOldAuthorMade(evolu, VK7, "synced");
      await evoluOldAuthorMade(evolu, ALBO1, "synced");
      const expected = await rewriteOld(OLD_MESSAGES, REWRITER);

      // Act, Assert
      const outcome = await broughtUp(folder, "evolu");
      expect(outcome.ids).toStrictEqual(expected.ids);

      // Assert
      const held = await heldIn(evolu);
      expect(held.get(VK7)).toStrictEqual(idsBy(expected.written, VK7));
      expect(held.get(ALBO1)).toStrictEqual(idsBy(expected.written, ALBO1));
    });

    it("refuses a rewrite whose row's author has no database here, nothing written", async () => {
      // Arrange
      const folder = storeFolder();
      const evolu = evoluIn(folder);
      await evoluOldAuthorMade(evolu, ALBO1, "synced");

      // Act, Assert
      await expect(broughtUp(folder, "evolu")).rejects.toThrow(
        /^slikWritten \S+ is cl-vk7's, whose Evolu database isn't here to write it in$/u,
      );

      // Assert
      const held = await heldIn(evolu);
      expect(held).toStrictEqual(new Map([[ALBO1, OLD_MESSAGES.map(({ id }) => id).toSorted()]]));
    });
  },
);
