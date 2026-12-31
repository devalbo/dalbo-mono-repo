import { shownWords } from "dalbo-brands";
import { idOf, REPO_ID, sliceAddedFact } from "dalbo-facts/shared-test";
import { describe, expect, it, vi } from "vitest";
import { failed, succeeded } from "#src/commands/result.ts";
import { checkAndWrite, settleAndWrite } from "#src/commands/signed/checkedWrites.ts";
import { writeSigned } from "#src/commands/signed/signedCommand.ts";
import type { Signing } from "#src/commands/signing.ts";
import { fakeContext, path, workspaceFiles } from "#tests/helpers/fakeContext.ts";
import { ME, RUN, making, TWO } from "#tests/unit/commands/signed/makings.ts";

describe("a command's fact", () => {
  it("is made from who, when and which repo, and written to both stores; the same again isn't new", async () => {
    // Arrange
    const fake = fakeContext({
      files: workspaceFiles("dalbo-mono-repo"),
      clock: [Date.UTC(2026, 11, 5, 23, 10)],
    });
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
    const signed = {
      fact,
      id: idOf(fact, ME),
      into: { stores: [{ shown: "sqlite" }, { shown: "evolu" }], pages: false },
    };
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
});

describe("a command's fact that can't be made", () => {
  it("isn't written when it can't be made, and why is said", async () => {
    // Arrange
    const fake = fakeContext({ files: workspaceFiles("dalbo-mono-repo") });
    const refusal = failed("SLICE_NOT_FOUND", shownWords("no slice-009"));

    // Act
    const result = await checkAndWrite(fake.ctx, RUN, {
      ...making(() => Promise.resolve({ facts: [sliceAddedFact({})], extra: path("/repo") })),
      check: () => Promise.resolve(refusal),
    });

    // Assert
    expect(result).toStrictEqual(refusal);
    expect(fake.rows.sqlite.size + fake.rows.evolu.size).toBe(0);
  });
});

describe("facts written together, one write a command (slice-003a1, V7)", () => {
  it("are given back in order, each new or already there by the ids the write added", async () => {
    // Arrange
    const fake = fakeContext({ files: workspaceFiles("dalbo-mono-repo") });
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
    const fake = fakeContext({ files: workspaceFiles("dalbo-mono-repo") });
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

/** How a command with nothing to say settles what it writes, by the rows it's shown. */
type Settle = Parameters<typeof settleAndWrite<never, null>>[2]["settle"];

describe("a command that may have nothing to write", () => {
  it("writes none where another's write left it nothing, by the rows there are under the lock", async () => {
    // Arrange
    const fake = fakeContext({ files: workspaceFiles("dalbo-mono-repo") });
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
    const fake = fakeContext({ files: workspaceFiles("dalbo-mono-repo") });
    const refusal = failed("SLICE_NOT_FOUND", shownWords("no slice-009"));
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
