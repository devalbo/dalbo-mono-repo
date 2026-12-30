import { describe, expect, it, vi } from "vitest";
import type { RewritesRows } from "#src/facts/layout/keeping.ts";
import { OLD_MESSAGES, REWRITER } from "#tests/helpers/older/oldMessages.ts";
import { broughtUpIn } from "#tests/helpers/older/bringing/databaseUp.ts";
import { RUN_FILE } from "#tests/helpers/older/bringing/runFile.ts";
import { MAKING } from "#tests/helpers/sqlite/kept.ts";
import { olderHolding } from "./stoppedRun.ts";

/** What finishing a run from what it kept asks of the store (slice-062b, Design 6). */

const HOW = { by: REWRITER, rowsFrom: null };

describe("a run stopped as its rewrite was done, finished from what it kept", () => {
  it("writes nothing: each new row is there already", async () => {
    // Arrange
    const folder = olderHolding(OLD_MESSAGES);
    const stopped = vi.spyOn(RUN_FILE, "forget").mockResolvedValueOnce();
    await broughtUpIn(folder, "sqlite", HOW, MAKING);
    const rewritten = vi.fn<RewritesRows["rewritten"]>();
    const making = { ...MAKING, sqliteIn: () => ({ ...MAKING.sqliteIn(folder), rewritten }) };

    // Act
    const { ids } = await broughtUpIn(folder, "sqlite", HOW, making);

    // Assert
    expect(stopped).toHaveBeenCalledTimes(2);
    expect(ids.size).toBeGreaterThan(0);
    expect(rewritten).not.toHaveBeenCalled();
  });
});
