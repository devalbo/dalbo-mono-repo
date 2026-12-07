import { describe, expect, it } from "vitest";
import {
  listEither,
  readChoice,
  serveRelay,
  storeWhereOf,
  withReadStore,
  withWriteStores,
  writeBoth,
} from "../../../src/commands/storeAccess.ts";
import { succeeded } from "../../../src/commands/result.ts";
import { DALBO_RELAY, type RelayAddress, relayAddressSchema } from "../../../src/facts/relay.ts";
import { agentSchema } from "../../../src/facts/sliceSchema.ts";
import { fakeContext, path, workspaceFiles } from "../../helpers/fakeContext.ts";
import { sliceFact } from "../../helpers/sliceFacts.ts";
import { plainResult } from "../../helpers/plainError.ts";

const ME = agentSchema.parse("clanker-d-albo-1");
const OTHER_RELAY = relayAddressSchema.parse("ws://localhost:5000/");
const IN_REPO = path("/repo/packages/p");
const READ = { store: null, author: null, relay: null } as const;
const WRITE = { author: ME, relay: null } as const;
const nothing = () => Promise.resolve(succeeded(null));
const inWorkspace = (options: Parameters<typeof fakeContext>[0] = {}) =>
  fakeContext({ files: workspaceFiles(), ...options });

describe("readChoice", () => {
  it("reads SQLite unless told otherwise, with or without an author", () => {
    expect(readChoice(READ)).toEqual(succeeded({ kind: "sqlite", author: null }));
    expect(readChoice({ ...READ, store: "sqlite", author: ME })).toEqual(
      succeeded({ kind: "sqlite", author: ME }),
    );
  });

  it("reads Evolu as an author, on dalbo's relay or the one named", () => {
    expect(readChoice({ ...READ, store: "evolu", author: ME })).toEqual(
      succeeded({ kind: "evolu", author: ME, relay: DALBO_RELAY }),
    );
    expect(readChoice({ store: "evolu", author: ME, relay: OTHER_RELAY })).toEqual(
      succeeded({ kind: "evolu", author: ME, relay: OTHER_RELAY }),
    );
  });

  it("refuses Evolu without an author", () => {
    expect(readChoice({ ...READ, store: "evolu" })).toMatchObject({
      success: false,
      error: { code: "AUTHOR_REQUIRED" },
    });
  });
});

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

describe("withReadStore", () => {
  it("opens the one store picked, with the repo, its folder and where the store is, and closes it", async () => {
    const fake = inWorkspace();
    const result = await withReadStore(fake.ctx, IN_REPO, READ, async (store, reading) => ({
      slices: await store.list("slice"),
      repo: reading.repo,
      root: reading.root,
      kind: reading.where.kind,
    }));
    expect(result).toEqual(
      succeeded({ slices: [], repo: "dalbo-mono-repo", root: "/repo", kind: "sqlite" }),
    );
    expect(fake.opened.map(({ choice }) => choice.kind)).toEqual(["sqlite"]);
  });

  it("refuses outside a workspace, and a read of Evolu without an author", async () => {
    const outside = await withReadStore(fakeContext().ctx, IN_REPO, READ, () =>
      Promise.resolve(null),
    );
    expect(outside).toMatchObject({ success: false, error: { code: "ROOT_NOT_FOUND" } });
    const noAuthor = await withReadStore(
      inWorkspace().ctx,
      IN_REPO,
      { ...READ, store: "evolu" },
      () => Promise.resolve(null),
    );
    expect(noAuthor).toMatchObject({ success: false, error: { code: "AUTHOR_REQUIRED" } });
  });
});

describe("withWriteStores", () => {
  it("opens SQLite and Evolu, both as the author, on dalbo's relay or the one named", async () => {
    const fake = inWorkspace();
    await withWriteStores(fake.ctx, IN_REPO, WRITE, () => Promise.resolve(succeeded(null)));
    await withWriteStores(fake.ctx, IN_REPO, { author: ME, relay: OTHER_RELAY }, () =>
      Promise.resolve(succeeded(null)),
    );
    expect(fake.opened.map(({ choice }) => choice)).toEqual([
      { kind: "sqlite", author: ME },
      { kind: "evolu", author: ME, relay: DALBO_RELAY },
      { kind: "sqlite", author: ME },
      { kind: "evolu", author: ME, relay: OTHER_RELAY },
    ]);
  });

  it("refuses outside a workspace, and a write without an author", async () => {
    expect(await withWriteStores(fakeContext().ctx, IN_REPO, WRITE, nothing)).toMatchObject({
      success: false,
      error: { code: "ROOT_NOT_FOUND" },
    });
    expect(
      await withWriteStores(inWorkspace().ctx, IN_REPO, { author: null, relay: null }, nothing),
    ).toMatchObject({ success: false, error: { code: "AUTHOR_REQUIRED" } });
  });
});

describe("writeBoth and listEither", () => {
  it("writes to both stores, and lists what either holds, each fact once", async () => {
    const fake = inWorkspace();
    const result = await withWriteStores(fake.ctx, IN_REPO, WRITE, async (stores) => {
      await stores.evolu.write([sliceFact({ slice: "slice-002" })]);
      const written = await writeBoth(stores, [sliceFact()]);
      const listed = await listEither(stores, "slice");
      return succeeded({ written, slices: listed.map((row) => row.slice).toSorted() });
    });
    expect(result).toEqual(
      succeeded({
        written: succeeded({
          sqlite: { written: 1, skipped: 0 },
          evolu: { written: 1, skipped: 0 },
        }),
        slices: ["slice-001", "slice-002"],
      }),
    );
  });

  it.each(["sqlite", "evolu"] as const)(
    "names %s when it fails, and keeps what the other took",
    async (failing) => {
      const fake = inWorkspace({ failing });
      const result = await withWriteStores(fake.ctx, IN_REPO, WRITE, (stores) =>
        writeBoth(stores, [sliceFact()]),
      );
      expect(plainResult(result)).toEqual({
        success: false,
        error: {
          code: "STORE_WRITE_FAILED",
          message: `${failing} didn't take them (Error: disk full): run it again`,
        },
      });
      const other = failing === "sqlite" ? "evolu" : "sqlite";
      expect(fake.rows[other].size).toBe(1);
      expect(fake.rows[failing].size).toBe(0);
    },
  );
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
