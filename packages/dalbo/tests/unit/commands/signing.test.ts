import { shownWords } from "dalbo-brands";
import { agentSchema } from "dalbo-facts";
import { idOf, REPO_ID, sliceAddedFact, stateSetFact } from "dalbo-facts/shared-test";
import { describe, expect, it, vi } from "vitest";
import { failed, succeeded } from "#src/commands/result.ts";
import {
  type CheckedWrite,
  checkAndWrite,
  settleAndWrite,
} from "#src/commands/signed/checkedWrites.ts";
import { type Signer, writeSigned } from "#src/commands/signed/signedCommand.ts";
import type { Signing } from "#src/commands/signing.ts";
import { type FakeOptions, fakeContext, path, workspaceFiles } from "#tests/helpers/fakeContext.ts";
import { errorOf, plainError } from "#tests/helpers/plainError.ts";

/** Facts signed and written together, whichever way a command writes them (slice-003a1, Design 3; slice-033c, Design 5). */

const ME = agentSchema.parse("clanker-d-albo-1");
const RUN: Parameters<typeof writeSigned>[1] = {
  from: path("/repo/packages/p"),
  args: { author: ME, relay: null },
};

/** Nothing read and nothing refused: `make` alone. */
type Making = CheckedWrite<never, null, null, Signer["root"]>;
const making = (make: Making["make"]): Making => ({
  kinds: [],
  first: () => Promise.resolve(null),
  check: () => Promise.resolve(succeeded(null)),
  make,
});

describe("a command's fact", () => {
  it("is made from who, when and which repo, and written to both stores; the same again isn't new", async () => {
    // Arrange
    const fake = fakeContext({ files: workspaceFiles(), clock: [Date.UTC(2026, 11, 5, 23, 10)] });
    const fact = sliceAddedFact({ atTime: "2026-12-05T23:10:00.000Z" });
    const seen: Signing[] = [];
    const added = making((_, signing) => {
      seen.push(signing);
      return Promise.resolve({ facts: [fact], extra: signing.root });
    });

    // Act
    const result = await checkAndWrite(fake.ctx, RUN, added);
    const again = await writeSigned(fake.ctx, RUN, [fact]);

    // Assert
    const signed = { fact, id: idOf(fact, ME), into: ["sqlite", "evolu"] };
    expect(seen).toMatchObject([
      { me: ME, at: "2026-12-05T23:10:00.000Z", repo: "dalbo-mono-repo", repoId: REPO_ID },
    ]);
    expect(result).toStrictEqual(
      succeeded({ signed: [{ ...signed, written: true }], extra: "/repo" }),
    );
    expect(again).toStrictEqual(
      succeeded({ signed: [{ ...signed, written: false }], extra: null }),
    );
  });

  it("isn't written when it can't be made, and why is said", async () => {
    // Arrange
    const fake = fakeContext({ files: workspaceFiles() });
    const refusal = failed<null>("SLICE_NOT_FOUND", shownWords("no slice-009"));

    // Act
    const result = await checkAndWrite(fake.ctx, RUN, {
      ...making(() => Promise.resolve({ facts: [sliceAddedFact()], extra: path("/repo") })),
      check: () => Promise.resolve(refusal),
    });

    // Assert
    expect(result).toStrictEqual(refusal);
    expect(fake.rows.sqlite.size + fake.rows.evolu.size).toBe(0);
  });
});

/** A slice and its update, to be written together. */
const TWO: readonly [ReturnType<typeof sliceAddedFact>, ReturnType<typeof stateSetFact>] = [
  sliceAddedFact(),
  stateSetFact(),
];

describe("facts written together, one write a command (slice-003a1, V7)", () => {
  it("are given back in order, each new or already there by the ids the write added", async () => {
    // Arrange
    const fake = fakeContext({ files: workspaceFiles() });
    await writeSigned(fake.ctx, RUN, [TWO[0]]);

    // Act
    const result = await writeSigned(fake.ctx, RUN, TWO);

    // Assert
    expect(result).toMatchObject(
      succeeded({
        signed: [
          { fact: TWO[0], written: false },
          { fact: TWO[1], written: true },
        ],
      }),
    );
  });

  it("are one write, all of them", async () => {
    // Arrange
    const fake = fakeContext({ files: workspaceFiles() });
    const writes: (typeof TWO)["length"][] = [];
    const open: typeof fake.ctx.facts.open = async (folder, choice) => {
      const store = await fake.ctx.facts.open(folder, choice);
      const write: typeof store.write = (facts) => {
        expect(facts).toHaveLength(TWO.length);
        writes.push(TWO.length);
        return store.write(facts);
      };
      return { ...store, write };
    };

    // Act
    await writeSigned({ ...fake.ctx, facts: { ...fake.ctx.facts, open } }, RUN, TWO);

    // Assert
    expect(writes).toStrictEqual([2]);
  });
});

/** The store a command is set to, and the one that refuses. */
type Refusing = readonly [FakeOptions["store"], NonNullable<FakeOptions["failing"]>];

describe("facts written together, a store refusing one", () => {
  it.each<Refusing>([
    ["sqlite", "sqlite"],
    ["evolu", "evolu"],
    ["parity", "sqlite"],
  ])("are none of them kept when the %s store refuses the second", async (store, failing) => {
    // Arrange
    const fake = fakeContext({ files: workspaceFiles(), store, failing, failAtFact: 2 });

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
    const fake = fakeContext({ files: workspaceFiles(), failingCommit: true });

    // Act
    const result = await writeSigned(fake.ctx, RUN, TWO);

    // Assert
    expect(plainError(errorOf(result))).toStrictEqual({
      code: "STORE_WRITE_FAILED",
      message:
        "sqlite didn't take them (disk full)\nevolu took them, so copying them to sqlite completes the write: pnpm dalbo facts copy --author clanker-d-albo-1",
    });
    expect([fake.rows.sqlite.size, fake.rows.evolu.size]).toStrictEqual([0, 2]);
  });

  it("after Evolu refused: nothing held, run it again", async () => {
    // Arrange
    const fake = fakeContext({ files: workspaceFiles(), failingCommit: true, failing: "evolu" });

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
    const fake = fakeContext({ files: workspaceFiles(), failingCommit: true, store: "sqlite" });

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
    const fake = fakeContext({ files: workspaceFiles() });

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

/** How a command with nothing to say settles what it writes, by the rows it's shown. */
type Settle = Parameters<typeof settleAndWrite<never, null>>[2]["settle"];

describe("a command that may have nothing to write", () => {
  it("writes none where another's write left it nothing, by the rows there are under the lock", async () => {
    // Arrange
    const fake = fakeContext({ files: workspaceFiles() });
    const settle = vi
      .fn<Settle>()
      .mockReturnValue(succeeded({ factsAt: null, extra: null }))
      .mockReturnValueOnce(succeeded({ factsAt: () => TWO, extra: null }));

    // Act
    const result = await settleAndWrite(fake.ctx, RUN, { kinds: [], settle });

    // Assert
    expect(result).toStrictEqual(succeeded({ signed: null, extra: null }));
    expect(fake.rows.sqlite.size).toBe(0);
  });

  it("is refused by those rows too", async () => {
    // Arrange
    const fake = fakeContext({ files: workspaceFiles() });
    const refusal = failed<never>("SLICE_NOT_FOUND", shownWords("no slice-009"));
    const settle = vi
      .fn<Settle>()
      .mockReturnValue(refusal)
      .mockReturnValueOnce(succeeded({ factsAt: () => TWO, extra: null }));

    // Act
    const result = await settleAndWrite(fake.ctx, RUN, { kinds: [], settle });

    // Assert
    expect(result).toStrictEqual(refusal);
    expect(fake.rows.sqlite.size).toBe(0);
  });
});
