import type { OldRow, StoreFolder } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { bringUpIn } from "#src/facts/layout/bringUp.ts";
import type { ListKeeping } from "#src/facts/layout/keeping.ts";
import type { Making } from "#src/facts/layout/make.ts";
import { rewriteOld } from "#src/facts/migrating/rewrite.ts";
import { OLD_MESSAGES, REWRITER } from "#tests/helpers/older/oldMessages.ts";
import { olderWrites } from "#tests/helpers/older/oldStore.ts";
import { MAKING } from "#tests/helpers/sqlite/kept.ts";
import { BY_VK7, idsIn, olderHolding } from "./stoppedRun.ts";

/** A `facts migrate` that stopped at each step of its rewrite, finished from what it kept, by real files (slice-062b, Design 6). */

const HOW = { by: REWRITER, kept: null, rowsFrom: null };
type When = "before" | "after";
type Asked = "broughtUp" | "rewritten";

const killed = () => Promise.reject(new Error("killed"));

/** SQLite's side, stopped as it's asked for `at`: before that's done, or after. */
const stoppedAt = (at: Asked, when: When): Making => ({
  ...MAKING,
  sqliteIn: (folder) => {
    const whole = MAKING.sqliteIn(folder);
    const after: Pick<ListKeeping, Asked> = {
      broughtUp: () => whole.broughtUp().then(killed),
      rewritten: (rewriting) => whole.rewritten(rewriting).then(killed),
    };
    return { ...whole, [at]: when === "before" ? killed : after[at] };
  },
});

/** What's kept in `folder`; refused where there's none. */
const keptIn = async (folder: StoreFolder) => {
  const left = await MAKING.rewriteFiles.left(folder, "sqlite");
  if (left.is !== "left") throw new Error(`nothing kept that can be gone by: ${left.is}`);
  return left.kept;
};

/** A run that stopped, and then one that finishes it by what it kept. */
const stoppedThenFinished = async (rows: readonly OldRow[], making: Making) => {
  const folder = olderHolding(rows);
  await expect(bringUpIn(folder, "sqlite", HOW, making)).rejects.toThrow("killed");
  const kept = await keptIn(folder);
  const { ids } = await bringUpIn(folder, "sqlite", { by: kept, kept, rowsFrom: null }, MAKING);
  return { folder, ids };
};

describe("a rewrite that stopped, finished from what was kept", () => {
  // The migrations, then the rows' transaction: before each was done, and after.
  it.each<[at: Asked, when: When]>([
    ["broughtUp", "before"],
    ["broughtUp", "after"],
    ["rewritten", "before"],
    ["rewritten", "after"],
  ])("has what a run that didn't stop has: at %s, %s it was done", async (at, when) => {
    // Arrange
    const expected = await rewriteOld(OLD_MESSAGES, REWRITER);

    // Act
    const { folder, ids } = await stoppedThenFinished(OLD_MESSAGES, stoppedAt(at, when));

    // Assert
    const held = await idsIn(folder);
    expect(ids).toStrictEqual(expected.ids);
    expect(held).toStrictEqual(expected.written.map(({ id }) => id).toSorted());
  });
});

describe("a rewrite that stopped before its migrations, and an older dalbo wrote more since", () => {
  it("has the newer rows too once it's finished", async () => {
    // Arrange
    const folder = olderHolding(OLD_MESSAGES.slice(0, 1));
    const making = stoppedAt("broughtUp", "before");
    await expect(bringUpIn(folder, "sqlite", HOW, making)).rejects.toThrow("killed");
    const kept = await keptIn(folder);
    olderWrites(folder, OLD_MESSAGES.slice(1));
    const expected = await rewriteOld(OLD_MESSAGES, REWRITER);

    // Act
    await bringUpIn(folder, "sqlite", { by: kept, kept, rowsFrom: null }, MAKING);

    // Assert
    const held = await idsIn(folder);
    expect(held).toStrictEqual(expected.written.map(({ id }) => id).toSorted());
  });
});

describe("a rewrite that stopped twice", () => {
  it("is the stopped run's still, whoever finishes it, where it's stopped again", async () => {
    // Arrange
    const folder = olderHolding(OLD_MESSAGES);
    const making = stoppedAt("broughtUp", "after");
    await expect(bringUpIn(folder, "sqlite", HOW, making)).rejects.toThrow("killed");
    const first = await keptIn(folder);

    // Act
    const again = { by: first, kept: first, rowsFrom: null };
    await expect(bringUpIn(folder, "sqlite", again, making)).rejects.toThrow("killed");

    // Assert
    const second = await keptIn(folder);
    expect(second).toStrictEqual(first);
    expect(second.runner).not.toBe(BY_VK7.runner);
  });

  it("keeps nothing where no row is an older dalbo's", async () => {
    // Arrange
    const folder = olderHolding([]);

    // Act
    await bringUpIn(folder, "sqlite", HOW, MAKING);

    // Assert
    const left = await MAKING.rewriteFiles.left(folder, "sqlite");
    expect(left).toStrictEqual({ is: "none" });
  });
});
