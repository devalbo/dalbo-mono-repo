import { describe, expect, it, vi } from "vitest";
import { bringUpIn } from "#src/facts/layout/bringUp.ts";
import type { RewritesRows } from "#src/facts/layout/keeping.ts";
import { storeUp } from "#src/facts/migrating/storeUp.ts";
import { OLD_MESSAGES, REWRITER } from "#tests/helpers/older/oldMessages.ts";
import { keptIn, MAKING } from "#tests/helpers/sqlite/kept.ts";
import { olderHolding } from "./stoppedRun.ts";

/** What finishing a run from what it kept asks of the store (slice-062b, Design 6). */

describe("a run stopped as its rewrite was done, finished from what it kept", () => {
  it("writes nothing: each new row is there already", async () => {
    // Arrange
    const folder = olderHolding(OLD_MESSAGES);
    await bringUpIn(folder, "sqlite", { by: REWRITER, kept: null, rowsFrom: null }, MAKING);
    const rewritten = vi.fn<RewritesRows["rewritten"]>();
    const store = { ...keptIn(folder), rewritten };
    const kept = { ...REWRITER, rows: OLD_MESSAGES };

    // Act
    const { ids } = await storeUp(store, {
      by: REWRITER,
      kept,
      backup: null,
      keeps: () => Promise.resolve(),
    });

    // Assert
    expect(ids.size).toBeGreaterThan(0);
    expect(rewritten).not.toHaveBeenCalled();
  });
});
