import type { OldRow, StoreFolder } from "dalbo-facts";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { bringUpIn } from "#src/facts/layout/bringUp.ts";
import { checkedRowsIn, withColumnsLeft } from "#src/facts/migrating/readOld.ts";
import { rewriteOld } from "#src/facts/migrating/rewrite.ts";
import { OLD_MESSAGES, REWRITER } from "#tests/helpers/older/oldMessages.ts";
import { MAKING } from "#tests/helpers/sqlite/kept.ts";
import { keptOf, killedBetween, twoAuthors } from "./killedBetween.ts";

/** What finishes an Evolu migrate that was killed partway: what it kept (slice-062b, Design 6). */

// Its tests start programs (slice-031h).
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const idsOf = (rows: readonly Pick<OldRow, "id">[]) => rows.map(({ id }) => id).toSorted();
const heldIn = async (folder: StoreFolder) => {
  const rows = await checkedRowsIn(withColumnsLeft(MAKING.olderEvoluIn(folder)));
  return idsOf(rows);
};

describe("a migrate of Evolu's killed between two authors' databases", () => {
  it("has every row a run that wasn't killed has, once it's run again", async () => {
    // Arrange
    const folder = await twoAuthors();
    const expected = await rewriteOld(OLD_MESSAGES, REWRITER);
    const how = { by: REWRITER, kept: null, rowsFrom: null };
    await expect(bringUpIn(folder, "evolu", how, killedBetween())).rejects.toThrow("killed");
    const partway = await heldIn(folder);
    const kept = await keptOf(folder);

    // Act
    const { ids } = await bringUpIn(folder, "evolu", { ...how, kept }, MAKING);

    // Assert
    const held = await heldIn(folder);
    expect(partway).not.toStrictEqual(idsOf(expected.written));
    expect(ids).toStrictEqual(expected.ids);
    expect(held).toStrictEqual(idsOf(expected.written));
  });
});
