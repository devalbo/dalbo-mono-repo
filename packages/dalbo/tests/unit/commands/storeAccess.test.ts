import { describe, expect, it } from "vitest";
import {
  rowWords,
  serveRelay,
  storeWhereOf,
  withStore,
  writeTo,
} from "../../../src/commands/storeAccess.ts";
import { succeeded } from "../../../src/commands/result.ts";
import {
  DALBO_RELAY,
  type RelayAddress,
  relayAddressSchema,
} from "../../../src/facts/relayAddress.ts";
import { agentSchema } from "../../../src/facts/sliceSchema.ts";
import { fakeContext, path, workspaceFiles } from "../../helpers/fakeContext.ts";
import { sliceAddedFact } from "../../helpers/sliceFacts.ts";
import { idOf } from "../../helpers/idOf.ts";
import { plainResult } from "../../helpers/plainError.ts";

const ME = agentSchema.parse("clanker-d-albo-1");
const OTHER_RELAY = relayAddressSchema.parse("ws://localhost:5000/");
const OTHER = agentSchema.parse("cl-b");
const IN_REPO = path("/repo/packages/p");
const WRITE = { author: ME, relay: null } as const;
const nothing = () => Promise.resolve(succeeded(null));
const inWorkspace = (options: Parameters<typeof fakeContext>[0] = {}) =>
  fakeContext({ files: workspaceFiles(), ...options });

describe("storeWhereOf", () => {
  it("puts the stores under the home folder, by the repo's id", async () => {
    expect(await storeWhereOf(inWorkspace().ctx, path("/repo"), "sqlite")).toEqual({
      folder: "/home/me/.local/share/dalbo/0123456789ab",
      repoId: "0123456789ab",
      kind: "sqlite",
    });
  });

  it("puts them under DALBO_STORE_DIR when it's set", async () => {
    const { ctx } = inWorkspace({ storeDir: "/shared" });
    expect((await storeWhereOf(ctx, path("/repo"), "evolu")).folder).toBe("/shared/0123456789ab");
  });

  it("takes TEST_DALBO_STORE_DIR as the folder itself, with no repo id", async () => {
    const { ctx } = inWorkspace({ testStoreDir: "/test-store" });
    expect(await storeWhereOf(ctx, path("/repo"), "sqlite")).toEqual({
      folder: "/test-store",
      repoId: null,
      kind: "sqlite",
    });
  });
});

describe("withStore (slice-002a2, Design 1)", () => {
  it("opens one store, parity unless DALBO_STORE says, as the author, on dalbo's relay or the one named", async () => {
    const fake = inWorkspace();
    const seen = await withStore(fake.ctx, IN_REPO, WRITE, (_store, writer) =>
      Promise.resolve(succeeded([writer.kind, writer.repo, writer.root, writer.asMe])),
    );
    expect(seen).toEqual(
      succeeded(["parity", "dalbo-mono-repo", "/repo", " --author clanker-d-albo-1"]),
    );
    await withStore(fake.ctx, IN_REPO, { author: ME, relay: OTHER_RELAY }, nothing);
    await withStore(
      inWorkspace({ store: "sqlite", author: "cl-vk7" }).ctx,
      IN_REPO,
      { author: null, relay: null },
      nothing,
    );
    // Parity is SQLite (through openSqlite, which takes no relay) and the author's own Evolu,
    // opened over the fake's stores (parityOver).
    expect(fake.opened.map(({ choice }) => choice)).toEqual([
      { kind: "sqlite", author: ME },
      { kind: "evolu", author: ME, relay: DALBO_RELAY },
      { kind: "sqlite", author: ME },
      { kind: "evolu", author: ME, relay: OTHER_RELAY },
    ]);
  });

  it("refuses outside a workspace, without an author, and with a DALBO_STORE it can't read", async () => {
    expect(await withStore(fakeContext().ctx, IN_REPO, WRITE, nothing)).toMatchObject({
      success: false,
      error: { code: "ROOT_NOT_FOUND" },
    });
    expect(
      await withStore(inWorkspace().ctx, IN_REPO, { author: null, relay: null }, nothing),
    ).toMatchObject({ success: false, error: { code: "AUTHOR_REQUIRED" } });
    expect(await withStore(inWorkspace({ store: "x" }).ctx, IN_REPO, WRITE, nothing)).toMatchObject(
      {
        success: false,
        error: { code: "VALUE_INVALID" },
      },
    );
  });
});

describe("withStore: stores that differ", () => {
  it("refuses stores that differ, naming each fact and where it's missing, then facts copy", async () => {
    const fake = inWorkspace();
    await withStore(fake.ctx, IN_REPO, WRITE, async (store) => {
      await store.write([sliceAddedFact()]);
      return succeeded(null);
    });
    fake.rows.evolu.clear();
    const listed = await withStore(fake.ctx, IN_REPO, WRITE, async (store) =>
      succeeded(await store.list("sliceAdded")),
    );
    expect(plainResult(listed)).toEqual({
      success: false,
      error: {
        code: "STORE_PARITY",
        message: `the stores differ: sliceAdded slice-001 ${[...fake.rows.sqlite.keys()][0]?.slice(0, 8) ?? ""} isn't in evolu\ncopy what each is missing: pnpm dalbo facts copy --author clanker-d-albo-1`,
      },
    });
  });

  it("names who copies each gap: anyone into SQLite, only its author into Evolu (cl-rv1's validation)", async () => {
    const fake = inWorkspace({ author: "devalbo" });
    const theirs = sliceAddedFact({ sliceId: "slice-002" });
    const evoluOnly = sliceAddedFact({ sliceId: "slice-003" });
    fake.rows.sqlite.set(idOf(theirs, OTHER), { fact: theirs, author: OTHER });
    fake.rows.evolu.set(idOf(evoluOnly, OTHER), { fact: evoluOnly, author: OTHER });
    const listed = await withStore(
      fake.ctx,
      IN_REPO,
      { author: null, relay: null },
      async (store) => succeeded(await store.list("sliceAdded")),
    );
    const short = (fact: typeof theirs) => idOf(fact, OTHER).slice(0, 8);
    expect(plainResult(listed)).toEqual({
      success: false,
      error: {
        code: "STORE_PARITY",
        message: `the stores differ: sliceAdded slice-002 ${short(theirs)} isn't in evolu; sliceAdded slice-003 ${short(evoluOnly)} isn't in sqlite\ncopy what each is missing: pnpm dalbo facts copy --author cl-b, then pnpm dalbo facts copy`,
      },
    });
  });

  it("lets any other failure through", async () => {
    await expect(
      withStore(inWorkspace().ctx, IN_REPO, WRITE, () => Promise.reject(new Error("broken"))),
    ).rejects.toThrow("broken");
  });
});

describe("withStore: one fact under two authors (cl-rp1's finding 8 on slice-002a)", () => {
  it("refuses a fact under two authors, naming each, and says to start the stores again (cl-rp1's finding 8)", async () => {
    const fake = inWorkspace({ author: "devalbo" });
    const nobodysInSqlite = sliceAddedFact({ sliceId: "slice-002" });
    const nobodysInEvolu = sliceAddedFact({ sliceId: "slice-003" });
    fake.rows.sqlite.set(idOf(nobodysInSqlite, OTHER), { fact: nobodysInSqlite, author: null });
    fake.rows.evolu.set(idOf(nobodysInSqlite, OTHER), { fact: nobodysInSqlite, author: OTHER });
    fake.rows.sqlite.set(idOf(nobodysInEvolu, OTHER), { fact: nobodysInEvolu, author: OTHER });
    fake.rows.evolu.set(idOf(nobodysInEvolu, OTHER), { fact: nobodysInEvolu, author: null });
    const listed = await withStore(
      fake.ctx,
      IN_REPO,
      { author: null, relay: null },
      async (store) => succeeded(await store.list("sliceAdded")),
    );
    const short = (fact: typeof nobodysInSqlite) => idOf(fact, OTHER).slice(0, 8);
    expect(plainResult(listed)).toEqual({
      success: false,
      error: {
        code: "STORE_PARITY",
        message: `the stores differ: sliceAdded slice-002 ${short(nobodysInSqlite)} is no one's in sqlite and cl-b's in evolu; sliceAdded slice-003 ${short(nobodysInEvolu)} is cl-b's in sqlite and no one's in evolu\na fact under two authors is a store gone wrong: start the stores again`,
      },
    });
  });
});

describe("writeTo", () => {
  it.each(["sqlite", "evolu"] as const)(
    "names %s when it fails under parity, keeping none in either, and says run it again (V10)",
    async (failing) => {
      const fake = inWorkspace({ failing });
      const result = await withStore(fake.ctx, IN_REPO, WRITE, (store, { asMe }) =>
        writeTo(store, [sliceAddedFact()], asMe),
      );
      expect(plainResult(result)).toEqual({
        success: false,
        error: {
          code: "STORE_WRITE_FAILED",
          message: `${failing} didn't take them (disk full)\nthey weren't written: run it again`,
        },
      });
      expect(fake.rows.sqlite.size + fake.rows.evolu.size).toBe(0);
    },
  );

  it("says copying completes a write Evolu holds, SQLite's COMMIT having failed after it", async () => {
    const fake = inWorkspace({ failingCommit: true });
    const result = await withStore(fake.ctx, IN_REPO, WRITE, (store, { asMe }) =>
      writeTo(store, [sliceAddedFact()], asMe),
    );
    expect(plainResult(result)).toEqual({
      success: false,
      error: {
        code: "STORE_WRITE_FAILED",
        message:
          "sqlite didn't take them (disk full)\nevolu took them, so copying them to sqlite completes the write: pnpm dalbo facts copy --author clanker-d-albo-1",
      },
    });
    expect([fake.rows.sqlite.size, fake.rows.evolu.size]).toEqual([0, 1]);
  });
});

describe("serveRelay", () => {
  it("serves the relay from the repo's store folder, and says where", async () => {
    const fake = inWorkspace();
    const heard: RelayAddress[] = [];
    expect(
      await serveRelay(fake.ctx, IN_REPO, 4398, (address) => {
        heard.push(address);
      }),
    ).toEqual(succeeded({ port: 4398 }));
    expect(heard).toEqual([DALBO_RELAY]);
  });

  it("refuses outside a workspace", async () => {
    expect(await serveRelay(fakeContext().ctx, IN_REPO, 4398, () => {})).toMatchObject({
      success: false,
      error: { code: "ROOT_NOT_FOUND" },
    });
  });
});

describe("a row as a refusal names it (slice-003a2a, V22)", () => {
  it("is its kind, its slice where it has one, and its id's start; never undefined", () => {
    const id = "abcdefghijklmnopqrstuv";
    expect(rowWords("sliceAdded", sliceAddedFact(), id)).toBe("sliceAdded slice-001 abcdefgh");
    expect(rowWords("repoNamed", { repoId: "0123456789ab", repoName: "dalbo" }, id)).toBe(
      "repoNamed abcdefgh",
    );
  });
});
