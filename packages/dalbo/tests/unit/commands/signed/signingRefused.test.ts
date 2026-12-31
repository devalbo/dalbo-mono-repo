import { describe, expect, it } from "vitest";
import { succeeded } from "#src/commands/result.ts";
import { checkAndWrite, settleAndWrite } from "#src/commands/signed/checkedWrites.ts";
import { writeSigned } from "#src/commands/signed/signedCommand.ts";
import { type FakeOptions, fakeContext, workspaceFiles } from "#tests/helpers/fakeContext.ts";
import { errorOf, plainError } from "#tests/helpers/plainError.ts";
import { RUN, making, TWO } from "#tests/unit/commands/signed/makings.ts";

/** The store a command is set to, and the one that refuses. */
type Refusing = readonly [FakeOptions["store"], NonNullable<FakeOptions["failing"]>];

describe("facts written together, a store refusing one", () => {
  it.each<Refusing>([
    ["sqlite", "sqlite"],
    ["evolu", "evolu"],
    ["parity", "sqlite"],
  ])("are none of them kept when the %s store refuses the second", async (store, failing) => {
    // Arrange
    const fake = fakeContext({
      files: workspaceFiles("dalbo-mono-repo"),
      store,
      failing,
      failAtFact: 2,
    });

    // Act
    const result = await writeSigned(fake.ctx, RUN, TWO);

    // Assert
    expect(result).toMatchObject({ success: false, error: { code: "STORE_WRITE_FAILED" } });
    expect(fake.rows.sqlite.size + fake.rows.evolu.size).toBe(0);
  });
});

/** The same two, by a command that might have had nothing to write. */
const settledTwo = {
  kinds: [],
  settle: () => succeeded({ factsAt: () => TWO, extra: null }),
};

describe("SQLite's COMMIT failing at a write's end (slice-003a1, V10, B5, V21)", () => {
  it("after Evolu stored: Evolu holds them, SQLite none, and copying completes it", async () => {
    // Arrange
    const fake = fakeContext({ files: workspaceFiles("dalbo-mono-repo"), failingCommit: true });

    // Act
    const result = await writeSigned(fake.ctx, RUN, TWO);

    // Assert
    expect(plainError(errorOf(result))).toStrictEqual({
      code: "STORE_WRITE_FAILED",
      message:
        "sqlite didn't take them (disk full)\nit's kept, and the next write puts it in sqlite too: don't run it again",
    });
    expect([fake.rows.sqlite.size, fake.rows.evolu.size]).toStrictEqual([0, 2]);
  });

  it("after Evolu refused: nothing held, run it again", async () => {
    // Arrange
    const fake = fakeContext({
      files: workspaceFiles("dalbo-mono-repo"),
      failingCommit: true,
      failing: "evolu",
    });

    // Act
    const result = await writeSigned(fake.ctx, RUN, TWO);

    // Assert
    expect(plainError(errorOf(result))).toStrictEqual({
      code: "STORE_WRITE_FAILED",
      message: "evolu didn't take them (disk full)\nthey weren't written: run it again",
    });
    expect(fake.rows.sqlite.size + fake.rows.evolu.size).toBe(0);
  });
});

describe("a write failing with no other store to hold it (V21)", () => {
  it("in SQLite alone: nothing written, run it again", async () => {
    // Arrange
    const fake = fakeContext({
      files: workspaceFiles("dalbo-mono-repo"),
      failingCommit: true,
      store: "sqlite",
    });

    // Act
    const result = await settleAndWrite(fake.ctx, RUN, settledTwo);

    // Assert
    expect(plainError(errorOf(result))).toStrictEqual({
      code: "STORE_WRITE_FAILED",
      message: "sqlite didn't take them (disk full)\nthey weren't written: run it again",
    });
    expect(fake.rows.sqlite.size).toBe(0);
  });

  it("isn't said of any other failure, which is let through", async () => {
    // Arrange
    const fake = fakeContext({ files: workspaceFiles("dalbo-mono-repo") });

    // Act
    const broken = checkAndWrite(
      fake.ctx,
      RUN,
      making(() => Promise.reject(new Error("broken"))),
    );

    // Assert
    await expect(broken).rejects.toThrow("broken");
  });
});
