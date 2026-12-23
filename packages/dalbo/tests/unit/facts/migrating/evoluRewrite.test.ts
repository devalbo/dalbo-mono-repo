import { join } from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { evoluFolderSchema } from "dalbo-store-evolu";
import { bringUpIn } from "../../../../src/facts/layout/bringUp.ts";
import { evoluRowsIn } from "../../../../src/facts/migrating/readOld.ts";
import { rewriteOld } from "../../../../src/facts/migrating/rewrite.ts";
import { storeFolderSchema } from "dalbo-facts";
import { ALBO1, OLD_MESSAGES, REWRITER, VK7 } from "../../../helpers/older/oldMessages.ts";
import { factsGiven } from "../../../../shared-test/opening.ts";
import { evoluOldAuthorMade } from "../../../helpers/storeFiles.ts";
import { scratchFolder } from "dalbo-facts/shared-test";

/**
 * Evolu's older dalbo's rows rewritten in place, at its bring-up (slice-012c, R8: devalbo, "In
 * place, behind backup"): every author's database read, then in each, the old rows it holds marked
 * deleted and its author's rewritten rows written in one batch, the `migrated` labels in the
 * runner's; a rerun finding none. Each database is made in a process of its own, as an older
 * dalbo made it (`evoluAuthor.ts`).
 */

let place: { readonly folder: string };
beforeEach(() => {
  place = scratchFolder();
});
const evolu = () => evoluFolderSchema.parse(join(place.folder, "dalbo-db-evolu"));
const store = () => storeFolderSchema.parse(place.folder);

/** The ids each author's database holds now, by author, sorted. */
const heldNow = async (): Promise<Readonly<Record<string, readonly string[]>>> =>
  Object.fromEntries(
    [...(await evoluRowsIn(evolu()))].map(([author, rows]) => [
      author,
      rows.map(({ id }) => id).toSorted(),
    ]),
  );

/** The ids of `rows` by `author`, sorted. */
const idsBy = (
  rows: readonly { readonly id: string; readonly author: unknown }[],
  author: unknown,
) =>
  rows
    .filter((row) => row.author === author)
    .map(({ id }) => id)
    .toSorted();

/** Real Evolu databases, a helper process each: up to 13 s a test in a full check, so a minute's limit. */
const EVOLU_TIMEOUT_MS = 60_000;

describe(
  "Evolu's older dalbo's rows rewritten in place (slice-012c, R8)",
  { timeout: EVOLU_TIMEOUT_MS },
  () => {
    it("leaves each author's rewritten rows in their own database, the labels in the runner's", async () => {
      await evoluOldAuthorMade(evolu(), VK7);
      await evoluOldAuthorMade(evolu(), ALBO1);
      const expected = await rewriteOld(OLD_MESSAGES, REWRITER);
      const up = await bringUpIn(store(), "evolu", REWRITER, factsGiven());
      expect(up.ids).toEqual(expected.ids);
      expect(up.authors.toSorted()).toEqual([ALBO1, REWRITER.runner, VK7].toSorted());
      expect(await heldNow()).toEqual({
        [VK7]: idsBy(expected.written, VK7),
        [ALBO1]: idsBy(expected.written, ALBO1),
        [REWRITER.runner]: idsBy(expected.written, REWRITER.runner),
      });
    });

    it("finds nothing to rewrite at a rerun, this dalbo's messages read as its own", async () => {
      await evoluOldAuthorMade(evolu(), VK7);
      await bringUpIn(store(), "evolu", REWRITER, factsGiven());
      expect((await bringUpIn(store(), "evolu", REWRITER, factsGiven())).ids.size).toBe(0);
    });

    it("marks deleted each old row a database holds from a sync, every author's written once", async () => {
      await evoluOldAuthorMade(evolu(), VK7, "synced");
      await evoluOldAuthorMade(evolu(), ALBO1, "synced");
      const expected = await rewriteOld(OLD_MESSAGES, REWRITER);
      expect((await bringUpIn(store(), "evolu", REWRITER, factsGiven())).ids).toEqual(expected.ids);
      const held = await heldNow();
      expect(held[VK7]).toEqual(idsBy(expected.written, VK7));
      expect(held[ALBO1]).toEqual(idsBy(expected.written, ALBO1));
    });

    it("refuses a rewrite whose row's author has no database here, nothing written", async () => {
      await evoluOldAuthorMade(evolu(), ALBO1, "synced");
      await expect(bringUpIn(store(), "evolu", REWRITER, factsGiven())).rejects.toThrow(
        /^slikWritten \S+ is cl-vk7's, whose Evolu database isn't here to write it in$/u,
      );
      expect(await heldNow()).toEqual({ [ALBO1]: OLD_MESSAGES.map(({ id }) => id).toSorted() });
    });
  },
);
