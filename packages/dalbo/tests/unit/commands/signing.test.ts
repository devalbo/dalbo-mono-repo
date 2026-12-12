import { describe, expect, it } from "vitest";
import { failed, succeeded } from "../../../src/commands/result.ts";
import { signAndWrite, signAndWriteWith } from "../../../src/commands/signing.ts";
import { shownWords } from "dalbo-brands";
import type { DalboFacts, FactOf } from "../../../src/facts/schema.ts";
import { agentSchema } from "../../../src/facts/sliceSchema.ts";
import { factId } from "../../../src/facts/store.ts";
import { fakeContext, path, workspaceFiles } from "../../helpers/fakeContext.ts";
import { sliceFact, sliceUpdateFact } from "../../helpers/sliceFacts.ts";

const ME = agentSchema.parse("clanker-d-albo-1");
const IN_REPO = path("/repo/packages/p");
const WRITE = { author: ME, relay: null } as const;

describe("signAndWrite", () => {
  it("makes the fact from who, when and which repo, and writes it to both stores", async () => {
    const fake = fakeContext({ files: workspaceFiles(), clock: [Date.UTC(2026, 11, 5, 23, 10)] });
    const fact = sliceFact({ at: "2026-12-05T23:10:00.000Z" });
    const result = await signAndWrite(fake.ctx, IN_REPO, WRITE, (signing) => {
      expect({ me: signing.me, at: signing.at, repo: signing.repo }).toEqual({
        me: ME,
        at: "2026-12-05T23:10:00.000Z",
        repo: "dalbo-mono-repo",
      });
      return Promise.resolve(succeeded(fact));
    });
    expect(result).toEqual(succeeded({ fact, id: factId(fact), into: "parity", written: true }));
    const again = await signAndWrite(fake.ctx, IN_REPO, WRITE, () =>
      Promise.resolve(succeeded(fact)),
    );
    expect(again).toEqual(succeeded({ fact, id: factId(fact), into: "parity", written: false }));
  });

  it("writes nothing when the fact can't be made, and says why", async () => {
    const fake = fakeContext({ files: workspaceFiles() });
    const refusal = failed<FactOf<DalboFacts>>("SLICE_NOT_FOUND", shownWords("no slice-009"));
    expect(await signAndWrite(fake.ctx, IN_REPO, WRITE, () => Promise.resolve(refusal))).toEqual(
      refusal,
    );
    expect(fake.rows.sqlite.size + fake.rows.evolu.size).toBe(0);
  });

  it("says which store failed", async () => {
    const fake = fakeContext({ files: workspaceFiles(), failing: "evolu" });
    const result = await signAndWrite(fake.ctx, IN_REPO, WRITE, () =>
      Promise.resolve(succeeded(sliceFact())),
    );
    expect(result).toMatchObject({ success: false, error: { code: "STORE_WRITE_FAILED" } });
  });
});

describe("signAndWriteWith", () => {
  it("writes facts together, in order, handing back each as signed and what making them gave", async () => {
    const fake = fakeContext({ files: workspaceFiles() });
    const facts = [sliceFact(), sliceUpdateFact()] as const;
    const result = await signAndWriteWith(fake.ctx, IN_REPO, WRITE, (signing) =>
      Promise.resolve(succeeded({ facts, extra: signing.root })),
    );
    expect(result).toEqual(
      succeeded({
        signed: facts.map((fact) => ({
          fact,
          id: factId(fact),
          into: "parity",
          written: true,
        })),
        extra: "/repo",
      }),
    );
  });
});

/** The fake's context, its store counting the facts of each `write` it's asked for. */
const counting = () => {
  const fake = fakeContext({ files: workspaceFiles() });
  const writes: number[] = [];
  const ctx: typeof fake.ctx = {
    ...fake.ctx,
    facts: {
      ...fake.ctx.facts,
      open: async (folder, choice) => {
        const store = await fake.ctx.facts.open(folder, choice);
        return {
          ...store,
          write: (facts) => {
            writes.push(facts.length);
            return store.write(facts);
          },
        };
      },
    },
  };
  return { ctx, writes };
};

describe("signAndWriteWith, one write a command (slice-003a1, V7)", () => {
  it("asks the store for one write with all the facts", async () => {
    const { ctx, writes } = counting();
    const facts = [sliceFact(), sliceUpdateFact()] as const;
    await signAndWriteWith(ctx, IN_REPO, WRITE, () =>
      Promise.resolve(succeeded({ facts, extra: null })),
    );
    expect(writes).toEqual([2]);
  });

  it.each([
    ["sqlite", "sqlite"],
    ["evolu", "evolu"],
    ["parity", "sqlite"],
  ] as const)(
    "keeps none of them when the %s store refuses the second (V7)",
    async (store, failing) => {
      const fake = fakeContext({ files: workspaceFiles(), store, failing, failAtFact: 2 });
      const result = await signAndWriteWith(fake.ctx, IN_REPO, WRITE, () =>
        Promise.resolve(
          succeeded({ facts: [sliceFact(), sliceUpdateFact()] as const, extra: null }),
        ),
      );
      expect(result).toMatchObject({ success: false, error: { code: "STORE_WRITE_FAILED" } });
      expect(fake.rows.sqlite.size + fake.rows.evolu.size).toBe(0);
    },
  );

  it("says each fact new or already there, by the ids the write added", async () => {
    const fake = fakeContext({ files: workspaceFiles() });
    const there = sliceFact();
    await signAndWrite(fake.ctx, IN_REPO, WRITE, () => Promise.resolve(succeeded(there)));
    const result = await signAndWriteWith(fake.ctx, IN_REPO, WRITE, () =>
      Promise.resolve(succeeded({ facts: [there, sliceUpdateFact()] as const, extra: null })),
    );
    expect(result.success && result.data.signed.map((each) => each.written)).toEqual([false, true]);
  });
});
