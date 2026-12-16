import { describe, expect, it } from "vitest";
import type { Agent } from "../../../src/facts/sliceSchema.ts";
import { agentSchema } from "../../../src/facts/sliceSchema.ts";
import { jsonPathSchema } from "../../../src/facts/json/fileOps.ts";
import { JournalLeft } from "../../../src/facts/json/jsonWrite.ts";
import { StoreWriteError } from "../../../src/facts/storeWriteError.ts";
import { refusalOf, rowWords, storesSaid } from "../../../src/commands/storeRefusals.ts";
import { succeeded } from "../../../src/commands/result.ts";
import { withStore, writeTo } from "../../../src/commands/storeAccess.ts";
import { asMeOf } from "../../../src/commands/storeChoice.ts";
import { fakeContext, path, workspaceFiles } from "../../helpers/fakeContext.ts";
import { idOf } from "../../helpers/idOf.ts";
import { JSON_ROOT } from "../../helpers/jsonStores.ts";
import { plainResult } from "../../helpers/plainError.ts";
import { sliceAddedFact } from "../../helpers/sliceFacts.ts";
import { TRIO_SEEN } from "../../helpers/trio.ts";
import { JSONL_FS } from "../../../src/facts/storeWhere.ts";

/** What a command says when its stores differ or refuse, over the trio (slice-003a3, part 5). */

const ME = agentSchema.parse("cl-vk7");
const THEM = agentSchema.parse("cl-b");
const IN_REPO = path("/repo/packages/p");
const WRITE = { author: ME, relay: null } as const;
const FACT = sliceAddedFact();
const SHORT = idOf(FACT, ME).slice(0, 8);
const LOG = jsonPathSchema.parse(`${JSON_ROOT}/store/agents/agents.log.jsonl`);

/** A context whose store folder is set up as the trio. */
const onTrio = (options: Parameters<typeof fakeContext>[0] = {}) =>
  fakeContext({ files: workspaceFiles(), seen: TRIO_SEEN, ...options });

const written = (fake: ReturnType<typeof onTrio>) =>
  withStore(fake.ctx, IN_REPO, WRITE, (store, { asMe }) => writeTo(store, [FACT], asMe));
const listed = (fake: ReturnType<typeof onTrio>) =>
  withStore(fake.ctx, IN_REPO, WRITE, async (store) => succeeded(await store.list("sliceAdded")));

/** The fact put in SQLite and Evolu, as `author`'s, and not in the JSON store. */
const inThePair = (fake: ReturnType<typeof onTrio>, author: Agent) => {
  for (const rows of [fake.rows.sqlite, fake.rows.evolu]) {
    rows.set(idOf(FACT, author), { fact: FACT, author });
  }
};

describe("a gap in the trio (slice-003a3, Design 5)", () => {
  it("names the JSON store, and anyone copies into it", async () => {
    const fake = onTrio();
    inThePair(fake, THEM);
    expect(plainResult(await listed(fake))).toEqual({
      success: false,
      error: {
        code: "STORE_PARITY",
        message: `the stores differ: sliceAdded slice-001 ${idOf(FACT, THEM).slice(0, 8)} isn't in jsonl-fs\ncopy what each is missing: pnpm dalbo facts copy --author cl-vk7`,
      },
    });
  });

  it("in two of the three is said for each", async () => {
    const fake = onTrio();
    fake.rows.sqlite.set(idOf(FACT, ME), { fact: FACT, author: ME });
    expect(plainResult(await listed(fake))).toMatchObject({
      error: {
        message: `the stores differ: sliceAdded slice-001 ${SHORT} isn't in evolu; sliceAdded slice-001 ${SHORT} isn't in jsonl-fs\ncopy what each is missing: pnpm dalbo facts copy --author cl-vk7`,
      },
    });
  });
});

describe("a write the trio refuses", () => {
  it("is written in none when Evolu refuses: run it again", async () => {
    const fake = onTrio({ failing: "evolu" });
    expect(plainResult(await written(fake))).toEqual({
      success: false,
      error: {
        code: "STORE_WRITE_FAILED",
        message: "evolu didn't take them (disk full)\nthey weren't written: run it again",
      },
    });
    expect(fake.rows.sqlite.size + fake.rows.evolu.size).toBe(0);
  });

  it("held by the JSON store and Evolu, says copying them to SQLite completes it", async () => {
    expect(plainResult(await written(onTrio({ failingCommit: true })))).toEqual({
      success: false,
      error: {
        code: "STORE_WRITE_FAILED",
        message:
          "sqlite didn't take them (disk full)\njsonl-fs and evolu took them, so copying them to sqlite completes the write: pnpm dalbo facts copy --author cl-vk7",
      },
    });
  });

  it("is refused as the log's, not as the write's, when a line of it has gone bad", async () => {
    const fake = onTrio();
    fake.json.files.set(LOG, "<<<<<<< HEAD\n{}\n");
    expect(plainResult(await written(fake))).toMatchObject({
      error: { code: "STORE_UNREADABLE" },
    });
  });
});

describe("a write whose undo failed too (slice-003a3, chosen 1)", () => {
  const asMe = asMeOf(ME);
  it("says the JSON store may hold them, and to make the stores the same first", () => {
    const refused = refusalOf(new StoreWriteError("evolu", new Error("gone"), [JSONL_FS]), asMe);
    expect(plainResult(refused)).toEqual({
      success: false,
      error: {
        code: "STORE_WRITE_FAILED",
        message:
          "evolu didn't take them (gone)\nthe JSON store's undo failed too, so it may hold them after its next open: make the stores the same before running it again: pnpm dalbo facts copy --author cl-vk7",
      },
    });
    expect(refused).toMatchObject({ error: { partly: true } });
  });

  it("in the JSON store alone, says to look for them first, with nothing to copy between", () => {
    expect(plainResult(refusalOf(new JournalLeft(new Error("gone")), asMe))).toMatchObject({
      error: {
        message:
          "the JSON store's write failed, and so did its undo: it may hold them after its next open\nlook for them before running it again: pnpm dalbo slices --author cl-vk7",
      },
    });
  });
});

describe("stores and rows as a refusal names them", () => {
  it.each([
    [["sqlite"], "sqlite"],
    [["sqlite", "evolu"], "sqlite and evolu"],
    [["sqlite", "evolu", JSONL_FS], "sqlite, evolu and jsonl-fs"],
  ] as const)("says %j as %s", (stores, words) => {
    expect(storesSaid(stores)).toBe(words);
  });

  it("names a row by its kind, its slice where it has one, and its id's start; never undefined (slice-003a2a, V22)", () => {
    const id = "abcdefghijklmnopqrstuv";
    expect(rowWords("sliceAdded", FACT, id)).toBe("sliceAdded slice-001 abcdefgh");
    expect(rowWords("repoNamed", { repoId: "0123456789ab", repoName: "dalbo" }, id)).toBe(
      "repoNamed abcdefgh",
    );
  });
});
