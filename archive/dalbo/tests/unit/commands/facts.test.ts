import { describe, expect, it } from "vitest";
import {
  listFacts,
  parseFacts,
  serveRelay,
  storeChoice,
  storeDir,
  storeWhereOf,
  writeFacts,
} from "../../../src/commands/facts.ts";
import { taskCountFact, taskRunFact } from "../../helpers/factStoreContract.ts";
import { fakeContext, workspaceFiles } from "../../helpers/fakeContext.ts";

const P = "/repo/packages/p";
const STORES = "/home/me/.local/share/dalbo/0123456789ab";
const none = { store: undefined, author: undefined, relay: undefined };

describe("storeChoice", () => {
  it("is SQLite by default, as an author or none", () => {
    expect(storeChoice(none)).toEqual({ success: true, data: { kind: "sqlite", author: null } });
    expect(storeChoice({ ...none, author: "agent-a" })).toMatchObject({
      data: { author: "agent-a" },
    });
  });

  it("needs an author for Evolu", () => {
    expect(storeChoice({ ...none, store: "evolu" })).toMatchObject({
      error: { code: "AUTHOR_REQUIRED" },
    });
    expect(storeChoice({ store: "evolu", author: "agent-a", relay: "ws://x/" })).toEqual({
      success: true,
      data: { kind: "evolu", author: "agent-a", relay: "ws://x/" },
    });
  });

  it("refuses an author it can't name a file after, and an unknown store", () => {
    expect(storeChoice({ ...none, author: "Agent A" })).toMatchObject({
      error: { code: "AUTHOR_INVALID" },
    });
    expect(storeChoice({ ...none, store: "postgres" })).toMatchObject({
      error: { code: "STORE_UNKNOWN" },
    });
  });
});

describe("storeDir", () => {
  it("lives under the home folder, named by the repo's first commit, unless overridden", async () => {
    expect(await storeDir(fakeContext().ctx, "/repo")).toBe(STORES);
    expect(await storeDir(fakeContext({ storeDir: "/s" }).ctx, "/repo")).toBe("/s/0123456789ab");
  });

  it("is exactly TEST_DALBO_STORE_DIR when a test of the real binary sets it", async () => {
    const ctx = fakeContext({ storeDir: "/s", testStoreDir: "/tmp/store" }).ctx;
    expect(await storeDir(ctx, "/repo")).toBe("/tmp/store");
  });
});

describe("storeWhereOf", () => {
  it("names the store's folder, the repo id that named it, and its kind", async () => {
    const sqlite = { kind: "sqlite", author: null } as const;
    expect(await storeWhereOf(fakeContext({ storeDir: "/s" }).ctx, "/repo", sqlite)).toEqual({
      folder: "/s/0123456789ab",
      repoId: "0123456789ab",
      kind: "sqlite",
    });
  });

  it("has no repo id when TEST_DALBO_STORE_DIR gives the folder, since git isn't asked", async () => {
    const ctx = fakeContext({ testStoreDir: "/tmp/store" }).ctx;
    const evolu = { kind: "evolu", author: "clanker-1", relay: undefined } as const;
    expect(await storeWhereOf(ctx, "/repo", evolu)).toEqual({
      folder: "/tmp/store",
      repoId: null,
      kind: "evolu",
    });
  });
});

describe("parseFacts", () => {
  it("takes one fact or a list", () => {
    expect(parseFacts(JSON.stringify(taskRunFact()))).toEqual({
      success: true,
      data: [taskRunFact()],
    });
    expect(parseFacts(JSON.stringify([taskRunFact(), taskCountFact()]))).toMatchObject({
      success: true,
    });
  });

  it("refuses what isn't JSON, or isn't a fact", () => {
    const notJson = parseFacts("{");
    expect(notJson).toMatchObject({ error: { code: "FACT_INVALID" } });
    expect(notJson.success || notJson.error.message).toContain("not JSON");
    const missing = parseFacts(JSON.stringify({ type: "taskRun" }));
    expect(missing).toMatchObject({ error: { code: "FACT_INVALID" } });
    expect(missing.success || missing.error.message).toContain("at project");
    expect(parseFacts("[{}]")).toMatchObject({ error: { code: "FACT_INVALID" } });
  });
});

describe("writeFacts and listFacts", () => {
  it("writes to the store under the repo's folder, and lists what's there", async () => {
    const fake = fakeContext({ files: workspaceFiles() });
    const json = JSON.stringify([taskRunFact(), taskRunFact()]);
    expect(await writeFacts(fake.ctx, P, none, json)).toEqual({
      success: true,
      data: { written: 1, skipped: 1 },
    });
    const listed = await listFacts(fake.ctx, P, none, "taskRun");
    expect(listed).toMatchObject({ success: true, data: [{ task: "lint", author: null }] });
    expect(fake.facts.opened.map((open) => open.dir)).toEqual([STORES, STORES]);
  });

  it("refuses bad facts, an unknown type, a bad store, or no workspace, opening nothing", async () => {
    const fake = fakeContext({ files: workspaceFiles() });
    expect(await writeFacts(fake.ctx, P, none, "[1]")).toMatchObject({
      error: { code: "FACT_INVALID" },
    });
    expect(await listFacts(fake.ctx, P, none, "tasks")).toMatchObject({
      error: { code: "FACT_TYPE_UNKNOWN" },
    });
    expect(await listFacts(fake.ctx, P, { ...none, store: "evolu" }, "taskRun")).toMatchObject({
      error: { code: "AUTHOR_REQUIRED" },
    });
    expect(await listFacts(fake.ctx, "/nowhere", none, "taskRun")).toMatchObject({
      error: { code: "ROOT_NOT_FOUND" },
    });
    expect(fake.facts.opened).toEqual([]);
  });
});

describe("serveRelay", () => {
  it("serves on 4398 by default, or the port given, under the repo's folder", async () => {
    const fake = fakeContext({ files: workspaceFiles() });
    const urls: string[] = [];
    expect(
      await serveRelay(fake.ctx, P, (url) => {
        urls.push(url);
      }),
    ).toEqual({
      success: true,
      data: { port: 4398 },
    });
    await serveRelay(
      fake.ctx,
      P,
      (url) => {
        urls.push(url);
      },
      "4500",
    );
    expect(fake.facts.relays).toEqual([
      { dir: STORES, port: 4398 },
      { dir: STORES, port: 4500 },
    ]);
    expect(urls).toEqual(["ws://localhost:4398/", "ws://localhost:4500/"]);
  });
});

describe("serveRelay: refusals", () => {
  it("refuses a port that isn't one, and no workspace", async () => {
    const fake = fakeContext({ files: workspaceFiles() });
    expect(
      await serveRelay(
        fake.ctx,
        P,
        () => {
          // Never started.
        },
        "99999",
      ),
    ).toMatchObject({
      error: { code: "PORT_INVALID" },
    });
    expect(
      await serveRelay(fake.ctx, "/nowhere", () => {
        // Never started.
      }),
    ).toMatchObject({
      error: { code: "ROOT_NOT_FOUND" },
    });
    expect(fake.facts.relays).toEqual([]);
  });
});
