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
    expect(result).toEqual(
      succeeded({ fact, id: factId(fact), written: { sqlite: true, evolu: true } }),
    );
    const again = await signAndWrite(fake.ctx, IN_REPO, WRITE, () =>
      Promise.resolve(succeeded(fact)),
    );
    expect(again).toEqual(
      succeeded({ fact, id: factId(fact), written: { sqlite: false, evolu: false } }),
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
          written: { sqlite: true, evolu: true },
        })),
        extra: "/repo",
      }),
    );
  });

  it("stops at the first fact a store refuses, the ones before it written", async () => {
    const fake = fakeContext({ files: workspaceFiles(), failing: "sqlite", failAfter: 1 });
    const result = await signAndWriteWith(fake.ctx, IN_REPO, WRITE, () =>
      Promise.resolve(succeeded({ facts: [sliceFact(), sliceUpdateFact()] as const, extra: null })),
    );
    expect(result).toMatchObject({ success: false, error: { code: "STORE_WRITE_FAILED" } });
    expect(fake.rows.sqlite.size).toBe(1);
  });
});
