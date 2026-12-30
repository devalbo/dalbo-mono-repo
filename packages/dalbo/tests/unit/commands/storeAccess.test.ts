import { JUST_BUILT } from "#src/commands/store/judged.ts";
import { describe, expect, it } from "vitest";
import { serveRelay, storeWhereOf, withStore } from "#src/commands/storeAccess.ts";
import { writeSigned } from "#src/commands/signed/signedCommand.ts";
import { succeeded } from "#src/commands/result.ts";
import { DALBO_RELAY, type RelayAddress, relayAddressSchema, agentSchema } from "dalbo-facts";
import { type FakeOptions, fakeContext, path, workspaceFiles } from "#tests/helpers/fakeContext.ts";
import { sliceAddedFact, idOf, wsAt } from "dalbo-facts/shared-test";
import { plainResult } from "#tests/helpers/plainError.ts";

const ME = agentSchema.parse("clanker-d-albo-1");
const OTHER_RELAY = relayAddressSchema.parse(wsAt("localhost:5000/"));
const OTHER = agentSchema.parse("cl-b");
const IN_REPO = path("/repo/packages/p");
const WRITE: Parameters<typeof withStore>[2] = { author: ME, relay: null };
const nothing = () => Promise.resolve(succeeded(null));
const inWorkspace = (options: FakeOptions) =>
  fakeContext({ files: workspaceFiles("dalbo-mono-repo"), ...options });

describe("storeWhereOf", () => {
  it("puts the stores under the home folder, by the repo's id", async () => {
    // Act, Assert
    await expect(storeWhereOf(inWorkspace({}).ctx, path("/repo"))).resolves.toStrictEqual({
      folder: "/home/me/.local/share/dalbo/0123456789ab",
      repoId: "0123456789ab",
    });
  });

  it("puts them under DALBO_STORE_DIR when it's set", async () => {
    // Arrange
    const { ctx } = inWorkspace({ storeDir: "/shared" });

    // Act, Assert
    const storeWhere = await storeWhereOf(ctx, path("/repo"));
    expect(storeWhere.folder).toBe("/shared/0123456789ab");
  });

  it("takes TEST_DALBO_STORE_DIR as the folder itself, with no repo id", async () => {
    // Arrange
    const { ctx } = inWorkspace({ testStoreDir: "/test-store" });

    // Act, Assert
    await expect(storeWhereOf(ctx, path("/repo"))).resolves.toStrictEqual({
      folder: "/test-store",
      repoId: null,
    });
  });
});

describe("withStore (slice-002a2, Design 1)", () => {
  it("opens one store, parity unless DALBO_STORE says, as the author, on dalbo's relay or the one named", async () => {
    // Arrange
    const fake = inWorkspace({});

    // Act
    const seen = await withStore(fake.ctx, IN_REPO, WRITE, (_store, writer) =>
      Promise.resolve(succeeded([writer.writesTo, writer.repo, writer.root, writer.asMe])),
    );

    // Assert
    expect(seen).toStrictEqual(
      succeeded([
        { stores: [{ shown: "sqlite" }, { shown: "evolu" }], pages: false, lacks: [] },
        "dalbo-mono-repo",
        "/repo",
        " --author clanker-d-albo-1",
      ]),
    );

    // Act
    await withStore(fake.ctx, IN_REPO, { author: ME, relay: OTHER_RELAY }, nothing);
    await withStore(
      inWorkspace({ store: "sqlite", author: "cl-vk7" }).ctx,
      IN_REPO,
      { author: null, relay: null },
      nothing,
    );

    // Assert
    // Parity is SQLite (through openSqlite, which takes no relay) and the author's own Evolu,
    // opened over the fake's stores (parityOver).
    expect(fake.opened.map(({ choice }) => choice)).toStrictEqual([
      { kind: "sqlite", author: ME },
      { kind: "evolu", author: ME, relay: DALBO_RELAY, held: null, stillCurrent: JUST_BUILT },
      { kind: "sqlite", author: ME },
      { kind: "evolu", author: ME, relay: OTHER_RELAY, held: null, stillCurrent: JUST_BUILT },
    ]);
  });
});

describe("withStore, refused before a store is opened", () => {
  it("refuses outside a workspace, without an author, and with a DALBO_STORE it can't read", async () => {
    // Act, Assert
    await expect(withStore(fakeContext({}).ctx, IN_REPO, WRITE, nothing)).resolves.toMatchObject({
      success: false,
      error: { code: "ROOT_NOT_FOUND" },
    });
    await expect(
      withStore(inWorkspace({}).ctx, IN_REPO, { author: null, relay: null }, nothing),
    ).resolves.toMatchObject({ success: false, error: { code: "AUTHOR_REQUIRED" } });
    await expect(
      withStore(inWorkspace({ store: "x" }).ctx, IN_REPO, WRITE, nothing),
    ).resolves.toMatchObject({
      success: false,
      error: { code: "VALUE_INVALID" },
    });
  });
});

describe("withStore: stores that differ", () => {
  it("refuses stores that differ, naming each fact and where it's missing, then facts copy", async () => {
    // Arrange
    const fake = inWorkspace({});
    await writeSigned(fake.ctx, { from: IN_REPO, args: WRITE }, [sliceAddedFact({})]);
    fake.rows.evolu.clear();

    // Act
    const listed = await withStore(fake.ctx, IN_REPO, WRITE, async (store) => {
      const rows = await store.list("sliceAdded");
      return succeeded(rows);
    });

    // Assert
    expect(plainResult(listed)).toStrictEqual({
      success: false,
      error: {
        code: "STORE_PARITY",
        message: `the stores differ: sliceAdded slice-001 ${idOf(sliceAddedFact({}), ME).slice(0, 8)} isn't in evolu\ncopy what each is missing: pnpm dalbo facts copy --author clanker-d-albo-1`,
      },
    });
  });
});

describe("withStore: what it says of a gap, or of any other failure", () => {
  it("names who copies each gap: anyone into SQLite, only its author into Evolu (cl-rv1's validation)", async () => {
    // Arrange
    const fake = inWorkspace({ author: "devalbo" });
    const theirs = sliceAddedFact({ sliceId: "slice-002" });
    const evoluOnly = sliceAddedFact({ sliceId: "slice-003" });
    fake.rows.sqlite.set(idOf(theirs, OTHER), { fact: theirs, author: OTHER });
    fake.rows.evolu.set(idOf(evoluOnly, OTHER), { fact: evoluOnly, author: OTHER });

    // Act
    const listed = await withStore(
      fake.ctx,
      IN_REPO,
      { author: null, relay: null },
      async (store) => {
        const rows = await store.list("sliceAdded");
        return succeeded(rows);
      },
    );

    // Assert
    const short = (fact: typeof theirs) => idOf(fact, OTHER).slice(0, 8);
    expect(plainResult(listed)).toStrictEqual({
      success: false,
      error: {
        code: "STORE_PARITY",
        message: `the stores differ: sliceAdded slice-002 ${short(theirs)} isn't in evolu; sliceAdded slice-003 ${short(evoluOnly)} isn't in sqlite\ncopy what each is missing: pnpm dalbo facts copy --author cl-b, then pnpm dalbo facts copy`,
      },
    });
  });

  it("lets any other failure through", async () => {
    // Act, Assert
    await expect(
      withStore(inWorkspace({}).ctx, IN_REPO, WRITE, () => Promise.reject(new Error("broken"))),
    ).rejects.toThrow("broken");
  });
});

describe("withStore: one fact under two authors (cl-rp1's finding 8 on slice-002a)", () => {
  it("refuses a fact under two authors, naming each, and says to start the stores again (cl-rp1's finding 8)", async () => {
    // Arrange
    const fake = inWorkspace({ author: "devalbo" });
    const nobodysInSqlite = sliceAddedFact({ sliceId: "slice-002" });
    const nobodysInEvolu = sliceAddedFact({ sliceId: "slice-003" });
    fake.rows.sqlite.set(idOf(nobodysInSqlite, OTHER), { fact: nobodysInSqlite, author: null });
    fake.rows.evolu.set(idOf(nobodysInSqlite, OTHER), { fact: nobodysInSqlite, author: OTHER });
    fake.rows.sqlite.set(idOf(nobodysInEvolu, OTHER), { fact: nobodysInEvolu, author: OTHER });
    fake.rows.evolu.set(idOf(nobodysInEvolu, OTHER), { fact: nobodysInEvolu, author: null });

    // Act
    const listed = await withStore(
      fake.ctx,
      IN_REPO,
      { author: null, relay: null },
      async (store) => {
        const rows = await store.list("sliceAdded");
        return succeeded(rows);
      },
    );

    // Assert
    const short = (fact: typeof nobodysInSqlite) => idOf(fact, OTHER).slice(0, 8);
    expect(plainResult(listed)).toStrictEqual({
      success: false,
      error: {
        code: "STORE_PARITY",
        message: `the stores differ: sliceAdded slice-002 ${short(nobodysInSqlite)} is no one's in sqlite and cl-b's in evolu; sliceAdded slice-003 ${short(nobodysInEvolu)} is cl-b's in sqlite and no one's in evolu\na fact under two authors is a store gone wrong: start the stores again`,
      },
    });
  });
});

describe("a write a store refuses", () => {
  it.each<NonNullable<FakeOptions["failing"]>>(["sqlite", "evolu"])(
    "names %s when it fails under parity, keeping none in either, and says run it again (V10)",
    async (failing) => {
      // Arrange
      const fake = inWorkspace({ failing });

      // Act
      const result = await writeSigned(fake.ctx, { from: IN_REPO, args: WRITE }, [
        sliceAddedFact({}),
      ]);

      // Assert
      expect(plainResult(result)).toStrictEqual({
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
    // Arrange
    const fake = inWorkspace({ failingCommit: true });

    // Act
    const result = await writeSigned(fake.ctx, { from: IN_REPO, args: WRITE }, [
      sliceAddedFact({}),
    ]);

    // Assert
    expect(plainResult(result)).toStrictEqual({
      success: false,
      error: {
        code: "STORE_WRITE_FAILED",
        message:
          "sqlite didn't take them (disk full)\nit's kept, and the next write puts it in sqlite too: don't run it again",
      },
    });
    expect([fake.rows.sqlite.size, fake.rows.evolu.size]).toStrictEqual([0, 1]);
  });
});

describe("serveRelay", () => {
  it("serves the relay from the repo's store folder, and says where", async () => {
    // Arrange
    const fake = inWorkspace({});
    const heard: RelayAddress[] = [];

    // Act, Assert
    const served = await serveRelay(fake.ctx, IN_REPO, 4398, (address) => {
      heard.push(address);
    });
    expect(served).toStrictEqual(succeeded({ port: 4398 }));
    expect(heard).toStrictEqual([DALBO_RELAY]);
  });

  it("refuses outside a workspace", async () => {
    // Act, Assert
    await expect(serveRelay(fakeContext({}).ctx, IN_REPO, 4398, () => {})).resolves.toMatchObject({
      success: false,
      error: { code: "ROOT_NOT_FOUND" },
    });
  });
});
