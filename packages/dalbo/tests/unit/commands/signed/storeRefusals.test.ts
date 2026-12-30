import { describe, expect, it } from "vitest";
import {
  type Agent,
  agentSchema,
  factIdSchema,
  factTypeNameSchema,
  JSONL_FS,
  StoreWriteError,
} from "dalbo-facts";
import { jsonPathSchema } from "dalbo-store-json";
import { saidTogether } from "#shared-test/saidAs.ts";
import { rowWords } from "#src/commands/signed/faultsFound.ts";
import { refusalOf } from "#src/commands/signed/storeRefusals.ts";
import { succeeded } from "#src/commands/result.ts";
import { writeSigned } from "#src/commands/signed/signedCommand.ts";
import { withStore } from "#src/commands/storeAccess.ts";
import { asMeOf } from "#src/commands/storeChoice.ts";
import { type FakeOptions, fakeContext, path, workspaceFiles } from "#tests/helpers/fakeContext.ts";
import { idOf, ownerSetFact, sliceAddedFact } from "dalbo-facts/shared-test";
import type { Joined, Recording } from "#src/adapters/recordingPorts.ts";
import { JSON_ROOT, undoFailed } from "dalbo-store-json/shared-test";
import { plainResult } from "#tests/helpers/plainError.ts";
import { TRIO_SEEN } from "#tests/helpers/sets/trio.ts";

/** What a command says when its stores differ or refuse, over the trio (slice-003a3, part 5). */

const ME = agentSchema.parse("cl-vk7");
const THEM = agentSchema.parse("cl-b");
const IN_REPO = path("/repo/packages/p");
const WRITE: Parameters<typeof withStore>[2] = { author: ME, relay: null };
const FACT = sliceAddedFact();
const SHORT = idOf(FACT, ME).slice(0, 8);
const LOG = jsonPathSchema.parse(`${JSON_ROOT}/store/agents/agents.log.jsonl`);

/** A context whose store folder is set up as the trio. */
const onTrio = (options: FakeOptions) =>
  fakeContext({ files: workspaceFiles(), seen: TRIO_SEEN, ...options });

const written = (fake: ReturnType<typeof onTrio>) =>
  writeSigned(fake.ctx, { from: IN_REPO, args: WRITE }, [FACT]);
const listed = (fake: ReturnType<typeof onTrio>) =>
  withStore(fake.ctx, IN_REPO, WRITE, async (store) => {
    const rows = await store.list("sliceAdded");
    return succeeded(rows);
  });

/** The fact put in SQLite and Evolu, as `author`'s, and not in the JSON store. */
const inThePair = (fake: ReturnType<typeof onTrio>, author: Agent) => {
  for (const rows of [fake.rows.sqlite, fake.rows.evolu]) {
    rows.set(idOf(FACT, author), { fact: FACT, author });
  }
};

describe("a gap in the trio (slice-003a3, Design 5)", () => {
  it("names the JSON store, and anyone copies into it", async () => {
    // Arrange
    const fake = onTrio({});
    inThePair(fake, THEM);

    // Act, Assert
    const read = await listed(fake);
    expect(plainResult(read)).toStrictEqual({
      success: false,
      error: {
        code: "STORE_PARITY",
        message: `the stores differ: sliceAdded slice-001 ${idOf(FACT, THEM).slice(0, 8)} isn't in jsonl-fs\ncopy what each is missing: pnpm dalbo facts copy --author cl-vk7`,
      },
    });
  });

  it("in two of the three is said for each", async () => {
    // Arrange
    const fake = onTrio({});
    fake.rows.sqlite.set(idOf(FACT, ME), { fact: FACT, author: ME });

    // Act, Assert
    const read = await listed(fake);
    expect(plainResult(read)).toMatchObject({
      error: {
        message: `the stores differ: sliceAdded slice-001 ${SHORT} isn't in evolu; sliceAdded slice-001 ${SHORT} isn't in jsonl-fs\ncopy what each is missing: pnpm dalbo facts copy --author cl-vk7`,
      },
    });
  });
});

/** The fact, on its way to all three and kept in none. */
const IN_NONE = {
  rows: [{ type: "sliceAdded", many: 1 }],
  stores: [
    { store: "sqlite", lacked: 1, has: "not-kept" },
    { store: "evolu", lacked: 1, has: "not-kept" },
    { store: JSONL_FS, lacked: 1, has: "not-kept" },
  ],
};

/** Two rows of an earlier run's, for the next write to take with it. */
const EARLIER: Joined = {
  facts: [ownerSetFact(), ownerSetFact()],
  settle: () => Promise.resolve(),
};
const nothing = () => {};
const RECORDING: Omit<Recording, "joining"> = {
  command: null,
  startedAt: FACT.atTime,
  refused: nothing,
  found: nothing,
  placed: nothing,
};

describe("a write that carries an earlier run's rows, refused", () => {
  it("counts them among what was being written", async () => {
    // Arrange
    const { ctx } = onTrio({ failing: "evolu" });
    const recording = { ...RECORDING, joining: () => Promise.resolve(EARLIER) };

    // Act
    const run = { from: IN_REPO, args: WRITE };
    const refused = await writeSigned({ ...ctx, recording }, run, [FACT]);

    // Assert
    expect(refused).toMatchObject({
      error: {
        fault: {
          writing: {
            rows: [
              { type: "sliceAdded", many: 1 },
              { type: "sliceOwnerSet", many: 2 },
            ],
            stores: ["sqlite", "evolu", JSONL_FS].map((store) => ({ store, lacked: 3 })),
          },
        },
      },
    });
  });
});

describe("a write the trio refuses", () => {
  it("is written in none when Evolu refuses: run it again", async () => {
    // Arrange
    const fake = onTrio({ failing: "evolu" });

    // Act, Assert
    const refused = await written(fake);
    expect(plainResult(refused)).toStrictEqual({
      success: false,
      error: {
        code: "STORE_WRITE_FAILED",
        message: "evolu didn't take them (disk full)\nthey weren't written: run it again",
      },
    });
    expect(fake.rows.sqlite.size + fake.rows.evolu.size).toBe(0);
  });

  it("held by the JSON store and Evolu, says copying them to SQLite completes it", async () => {
    // Act, Assert
    const held = await written(onTrio({ failingCommit: true }));
    expect(plainResult(held)).toStrictEqual({
      success: false,
      error: {
        code: "STORE_WRITE_FAILED",
        message:
          "sqlite didn't take them (disk full)\njsonl-fs and evolu took them, so copying them to sqlite completes the write: pnpm dalbo facts copy --author cl-vk7",
      },
    });
  });

  it("is refused as the log's, not as the write's, when a line of it has gone bad", async () => {
    // Arrange
    const fake = onTrio({});
    fake.json.files.set(LOG, "<<<<<<< HEAD\n{}\n");

    // Act, Assert
    await expect(written(fake)).resolves.toMatchObject({
      error: {
        code: "STORE_UNREADABLE",
        fault: {
          where: { is: "file", file: "store/agents/agents.log.jsonl" },
          writing: IN_NONE,
        },
      },
    });
  });
});

const asMe = asMeOf(ME);
const together = saidTogether(["sqlite", "evolu", JSONL_FS]);
const TRIO: Parameters<typeof refusalOf>[2] = {
  me: ME,
  writeFailed: together.writeFailed,
  types: [factTypeNameSchema.parse("sliceAdded")],
};

describe("a write whose undo failed too (slice-003a3, chosen 1)", () => {
  it("says the JSON store may hold them, and to make the stores the same first", () => {
    // Act
    const refused = refusalOf(
      new StoreWriteError("evolu", new Error("gone"), [JSONL_FS]),
      asMe,
      TRIO,
    );

    // Assert
    expect(plainResult(refused)).toStrictEqual({
      success: false,
      error: {
        code: "STORE_WRITE_FAILED",
        message:
          "evolu didn't take them (gone)\nthe JSON store's undo failed too, so it may hold them after its next open: make the stores the same before running it again: pnpm dalbo facts copy --author cl-vk7",
      },
    });
    expect(refused).toMatchObject({ error: { partly: true } });
  });

  it("in the JSON store alone, says to look for them first, with nothing to copy between, and that it may be written in part", () => {
    // Act
    const refused = refusalOf(undoFailed(new Error("gone")), asMe, TRIO);

    // Assert
    expect(refused).toMatchObject({ error: { partly: true } });
    expect(plainResult(refused)).toMatchObject({
      error: {
        message:
          "the JSON store's write failed, and so did its undo: it may hold them after its next open\nlook for them before running it again: pnpm dalbo slices --author cl-vk7",
      },
    });
  });

  it("says where nowhere, when what failed names none of the stores it was for", () => {
    // Act
    const refused = refusalOf(new Error("gone"), asMe, TRIO);

    // Assert
    expect(refused).toMatchObject({
      error: { fault: { stores: ["sqlite", "evolu", JSONL_FS], where: null } },
    });
  });
});

describe("rows as a refusal names them", () => {
  it("names a row by its kind, its slice where it has one, and its id's start; never undefined (slice-003a2a, V22)", () => {
    // Arrange
    const id = factIdSchema.parse("abcdefghijklmnopqrstuv");
    const [added, named] = [
      factTypeNameSchema.parse("sliceAdded"),
      factTypeNameSchema.parse("repoNamed"),
    ];

    // Act, Assert
    expect(rowWords(added, FACT, id)).toBe("sliceAdded slice-001 abcdefgh");
    expect(rowWords(named, { repoId: "0123456789ab", repoName: "dalbo" }, id)).toBe(
      "repoNamed abcdefgh",
    );
  });
});
