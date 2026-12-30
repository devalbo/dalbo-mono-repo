import { shownWords } from "dalbo-brands";
import { agentSchema } from "dalbo-facts";
import { idOf, sliceAddedFact } from "dalbo-facts/shared-test";
import { describe, expect, it, vi } from "vitest";
import { failed, succeeded } from "#src/commands/result.ts";
import { checkAndWrite, type CheckedWrite } from "#src/commands/signed/checkedWrites.ts";
import { fakeContext, path, workspaceFiles } from "#tests/helpers/fakeContext.ts";

/** A command that refuses or writes, by the store's one call (slice-033c, Design 5): what's said of its write. */

const ME = agentSchema.parse("clanker-d-albo-1");
const RUN_IN = { from: path("/repo/packages/p"), args: { author: ME, relay: null } };
const FACT = sliceAddedFact({});

const adding: CheckedWrite<"sliceAdded", null, null, null> = {
  kinds: ["sliceAdded"],
  first: () => Promise.resolve(null),
  check: () => Promise.resolve(succeeded(null)),
  make: () => Promise.resolve({ facts: [FACT], extra: null }),
};

describe("a command that refuses or writes", () => {
  it("gives its fact as signed, and says the same again was there already", async () => {
    // Arrange
    const { ctx } = fakeContext({ files: workspaceFiles("dalbo-mono-repo") });
    const signed = {
      fact: FACT,
      id: idOf(FACT, ME),
      into: { stores: [{ shown: "sqlite" }, { shown: "evolu" }], pages: false },
    };

    // Act
    const once = await checkAndWrite(ctx, RUN_IN, adding);
    const again = await checkAndWrite(ctx, RUN_IN, adding);

    // Assert
    expect(once).toStrictEqual(succeeded({ signed: [{ ...signed, written: true }], extra: null }));
    expect(again).toStrictEqual(
      succeeded({ signed: [{ ...signed, written: false }], extra: null }),
    );
  });

  it("says a store's refusal of the write as a refusal, nothing kept", async () => {
    // Arrange
    const { ctx, rows } = fakeContext({
      files: workspaceFiles("dalbo-mono-repo"),
      failing: "evolu",
    });

    // Act
    const refused = await checkAndWrite(ctx, RUN_IN, adding);

    // Assert
    expect(refused).toMatchObject({ success: false, error: { code: "STORE_WRITE_FAILED" } });
    expect(rows.sqlite.size).toBe(0);
  });
});

describe("what a command that refuses or writes meets under the lock", () => {
  it("asks its rules again once it has the lock, and is refused by what they say then", async () => {
    // Arrange
    const { ctx, rows } = fakeContext({ files: workspaceFiles("dalbo-mono-repo") });
    const refusal = failed("SLICE_NOT_FOUND", shownWords("gone since"));
    const check = vi.fn<typeof adding.check>();
    check.mockResolvedValueOnce(succeeded(null)).mockResolvedValueOnce(refusal);

    // Act
    const refused = await checkAndWrite(ctx, RUN_IN, { ...adding, check });

    // Assert
    expect(refused).toStrictEqual(refusal);
    expect(rows.sqlite.size).toBe(0);
  });

  it("throws on what isn't the store's: a fault of the command's own", async () => {
    // Arrange
    const { ctx } = fakeContext({ files: workspaceFiles("dalbo-mono-repo") });

    // Act
    const broken = checkAndWrite(ctx, RUN_IN, {
      ...adding,
      make: () => Promise.reject(new Error("a bug")),
    });

    // Assert
    await expect(broken).rejects.toThrow("a bug");
  });
});
