import { describe, expect, it } from "vitest";
import { failed, succeeded } from "../../../src/commands/result.ts";
import {
  signAndMaybeWrite,
  signAndWrite,
  signAndWriteWith,
} from "../../../src/commands/signing.ts";
import { plainError } from "../../helpers/plainError.ts";
import { shownWords } from "dalbo-brands";
import type { DalboFacts, FactOf } from "../../../src/facts/schema.ts";
import { agentSchema } from "../../../src/facts/sliceSchema.ts";
import { idOf } from "../../helpers/idOf.ts";
import { fakeContext, path, workspaceFiles } from "../../helpers/fakeContext.ts";
import { REPO_ID, sliceAddedFact, stateSetFact } from "../../helpers/sliceFacts.ts";

const ME = agentSchema.parse("clanker-d-albo-1");
const IN_REPO = path("/repo/packages/p");
const WRITE = { author: ME, relay: null } as const;

describe("signAndWrite", () => {
  it("makes the fact from who, when and which repo, and writes it to both stores", async () => {
    const fake = fakeContext({ files: workspaceFiles(), clock: [Date.UTC(2026, 11, 5, 23, 10)] });
    const fact = sliceAddedFact({ atTime: "2026-12-05T23:10:00.000Z" });
    const result = await signAndWrite(fake.ctx, IN_REPO, WRITE, (signing) => {
      expect({
        me: signing.me,
        at: signing.at,
        repo: signing.repo,
        repoId: signing.repoId,
      }).toEqual({
        me: ME,
        at: "2026-12-05T23:10:00.000Z",
        repo: "dalbo-mono-repo",
        repoId: REPO_ID,
      });
      return Promise.resolve(succeeded(fact));
    });
    expect(result).toEqual(
      succeeded({ fact, id: idOf(fact, ME), into: ["sqlite", "evolu"], written: true }),
    );
    const again = await signAndWrite(fake.ctx, IN_REPO, WRITE, () =>
      Promise.resolve(succeeded(fact)),
    );
    expect(again).toEqual(
      succeeded({ fact, id: idOf(fact, ME), into: ["sqlite", "evolu"], written: false }),
    );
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
      Promise.resolve(succeeded(sliceAddedFact())),
    );
    expect(result).toMatchObject({ success: false, error: { code: "STORE_WRITE_FAILED" } });
  });
});

describe("signAndWriteWith", () => {
  it("writes facts together, in order, handing back each as signed and what making them gave", async () => {
    const fake = fakeContext({ files: workspaceFiles() });
    const facts = [sliceAddedFact(), stateSetFact()] as const;
    const result = await signAndWriteWith(fake.ctx, IN_REPO, WRITE, (signing) =>
      Promise.resolve(succeeded({ facts, extra: signing.root })),
    );
    expect(result).toEqual(
      succeeded({
        signed: facts.map((fact) => ({
          fact,
          id: idOf(fact, ME),
          into: ["sqlite", "evolu"],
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
    const facts = [sliceAddedFact(), stateSetFact()] as const;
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
          succeeded({ facts: [sliceAddedFact(), stateSetFact()] as const, extra: null }),
        ),
      );
      expect(result).toMatchObject({ success: false, error: { code: "STORE_WRITE_FAILED" } });
      expect(fake.rows.sqlite.size + fake.rows.evolu.size).toBe(0);
    },
  );

  it("says each fact new or already there, by the ids the write added", async () => {
    const fake = fakeContext({ files: workspaceFiles() });
    const there = sliceAddedFact();
    await signAndWrite(fake.ctx, IN_REPO, WRITE, () => Promise.resolve(succeeded(there)));
    const result = await signAndWriteWith(fake.ctx, IN_REPO, WRITE, () =>
      Promise.resolve(succeeded({ facts: [there, stateSetFact()] as const, extra: null })),
    );
    expect(result.success && result.data.signed.map((each) => each.written)).toEqual([false, true]);
  });
});

/** A slice and its update, made to write together. */
const twoFacts = () =>
  Promise.resolve(succeeded({ facts: [sliceAddedFact(), stateSetFact()] as const, extra: null }));

describe("signAndWriteWith, SQLite's COMMIT failing at the end of exclusive (slice-003a1, V10, B5, V21)", () => {
  it("after Evolu stored: Evolu holds them, SQLite none, and copying completes it", async () => {
    const fake = fakeContext({ files: workspaceFiles(), failingCommit: true });
    const result = await signAndWriteWith(fake.ctx, IN_REPO, WRITE, twoFacts);
    expect(result.success ? null : plainError(result.error)).toEqual({
      code: "STORE_WRITE_FAILED",
      message:
        "sqlite didn't take them (disk full)\nevolu took them, so copying them to sqlite completes the write: pnpm dalbo facts copy --author clanker-d-albo-1",
    });
    expect([fake.rows.sqlite.size, fake.rows.evolu.size]).toEqual([0, 2]);
  });

  it("after Evolu refused: nothing held, run it again", async () => {
    const fake = fakeContext({
      files: workspaceFiles(),
      failingCommit: true,
      failing: "evolu",
    });
    const result = await signAndWriteWith(fake.ctx, IN_REPO, WRITE, twoFacts);
    expect(result.success ? null : plainError(result.error)).toEqual({
      code: "STORE_WRITE_FAILED",
      message: "sqlite didn't take them (disk full)\nthey weren't written: run it again",
    });
    expect(fake.rows.sqlite.size + fake.rows.evolu.size).toBe(0);
  });

  it("in SQLite alone: nothing written, run it again (V21)", async () => {
    const fake = fakeContext({ files: workspaceFiles(), failingCommit: true, store: "sqlite" });
    const result = await signAndMaybeWrite(fake.ctx, IN_REPO, WRITE, twoFacts);
    expect(result.success ? null : plainError(result.error)).toEqual({
      code: "STORE_WRITE_FAILED",
      message: "sqlite didn't take them (disk full)\nthey weren't written: run it again",
    });
    expect(fake.rows.sqlite.size).toBe(0);
  });

  it("lets any other failure of exclusive through", async () => {
    const fake = fakeContext({ files: workspaceFiles() });
    await expect(
      signAndWriteWith(fake.ctx, IN_REPO, WRITE, () => Promise.reject(new Error("broken"))),
    ).rejects.toThrow("broken");
  });
});
