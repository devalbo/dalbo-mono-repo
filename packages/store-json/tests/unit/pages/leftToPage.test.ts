import { agentSchema, factIdSchema } from "dalbo-facts";
import { idOf, sliceAddedFact } from "dalbo-facts/shared-test";
import { goneRowSchema } from "dalbo-store-interface";
import { describe, expect, it } from "vitest";
import {
  HOLDING_PAGES,
  JSON_ROOT,
  logged,
  type MemoryFileOps,
  memoryFileOps,
} from "#shared-test/index.ts";
import { jsonFilesAt } from "#src/jsonFiles.ts";
import { leave, leftThere, rowsToPage } from "#src/pages/leftToPage.ts";
import { type PagesAfterPorts, writesPages } from "#src/pages/pagesAfter.ts";
import { madeUp, pagePortsOver } from "#tests/helpers/madeUp.ts";
import { migratedBy } from "#tests/helpers/migrated.ts";

/** slice-033c, Design 13a: the files a write leaves, and who sees to them. */

const FILES = jsonFilesAt(JSON_ROOT);
const [A, B] = [factIdSchema.parse("a".repeat(22)), factIdSchema.parse("b".repeat(22))];

/** The ports a write's pages go through, `before` run as the pages' lock is had. */
const portsOver = (ops: MemoryFileOps["ops"], before: () => Promise<void>): PagesAfterPorts => ({
  ...pagePortsOver(ops),
  leftWords: madeUp().leftWords,
  holdingPages: async (body) => {
    await before();
    return body(HOLDING_PAGES);
  },
  readForPages: () => Promise.reject(new Error("read, with nothing of its own left")),
});

describe("what a write leaves", () => {
  it("is a file of its own, by a name never made from its rows, synced once it's whole", async () => {
    // Arrange
    const { ops, done } = memoryFileOps(new Map(), new Set());

    // Act
    const one = await leave(ops, FILES, [A]);
    const other = await leave(ops, FILES, [A]);
    const there = await leftThere(ops, FILES);

    // Assert
    expect(one).not.toBe(other);
    expect(new Set(there.keys())).toStrictEqual(new Set([one, other]));
    expect([...there.values()]).toStrictEqual([{ rows: [A] }, { rows: [A] }]);
    expect(done.slice(0, 2).map((each) => each.split(" ")[0])).toStrictEqual([
      "writeWhole",
      "sync",
    ]);
  });

  it("comes to the rows that are in the logs, each once, or every page where one says so", async () => {
    // Arrange
    const { ops } = memoryFileOps(new Map(), new Set());
    await leave(ops, FILES, [A, B]);
    await leave(ops, FILES, [A]);

    // Act
    const two = await leftThere(ops, FILES);
    await leave(ops, FILES, "every");
    const three = await leftThere(ops, FILES);
    const [some, all] = [two, three].map((left) => rowsToPage(left, new Set([A])));

    // Assert
    expect([some, all]).toStrictEqual([[A], "every"]);
  });
});

describe("whoever finds its own gone", () => {
  it("has nothing to do, before the pages' lock is asked for or once it's had", async () => {
    // Arrange
    const { ops, files } = memoryFileOps(new Map(), new Set());
    const file = await leave(ops, FILES, [A]);
    const own = new Set([file]);
    const locked: "asked"[] = [];
    const ports = portsOver(ops, () => {
      locked.push("asked");
      files.clear();
      return Promise.resolve();
    });

    // Act
    const had = await writesPages(ports, FILES, own);
    const before = await writesPages(ports, FILES, own);

    // Assert
    expect([had, before]).toStrictEqual(["seen-to-by-another", "seen-to-by-another"]);
    expect(locked).toStrictEqual(["asked"]);
  });
});

describe("whoever finds its own still there", () => {
  it("reads the logs once it has the pages' lock, so what's written meanwhile is on its pages", async () => {
    // Arrange
    const { ops } = memoryFileOps(new Map(), new Set());
    const file = await leave(ops, FILES, [A]);
    const order: ("has the lock" | "reads the logs")[] = [];
    const ports = portsOver(ops, () => {
      order.push("has the lock");
      return Promise.resolve();
    });
    const readForPages: PagesAfterPorts["readForPages"] = async () => {
      order.push("reads the logs");
      const left = await leftThere(ops, FILES);
      return { rows: [], left };
    };

    // Act
    const cameTo = await writesPages({ ...ports, readForPages }, FILES, new Set([file]));

    // Assert
    expect(cameTo).toBe("written");
    expect(order).toStrictEqual(["has the lock", "reads the logs"]);
  });
});

describe("a migration that rewrites rows", () => {
  const AGENT = agentSchema.parse("cl-vk7");
  const ROW = sliceAddedFact({});
  const held = { ...ROW, id: idOf(ROW, AGENT), author: AGENT };

  it.each([
    {
      does: "leaves every page, before a row is rewritten",
      rewrites: true,
      left: ["every"],
      first: [true],
    },
    { does: "leaves none where it rewrites none", rewrites: false, left: [], first: [] },
  ])("$does", async ({ rewrites, left, first }) => {
    // Arrange
    const memory = memoryFileOps(new Map(), new Set());
    logged(memory.files, [held]);
    const gone = [goneRowSchema.parse({ type: held.type, id: held.id })].filter(() => rewrites);

    // Act
    await migratedBy(memory, () => ({ gone, rows: [] }));
    const there = await leftThere(memory.ops, FILES);

    // Assert
    expect([...there.values()].map(({ rows }) => rows)).toStrictEqual(left);
    const written = memory.done.filter((op) => op.startsWith("writeWhole ")).slice(0, 1);
    expect(written.map((op) => op.includes("/pages-to-write/"))).toStrictEqual(first);
  });
});

describe("a file left that's gone as it's read", () => {
  it("is every page's: which it named isn't known", async () => {
    // Arrange
    const { ops } = memoryFileOps(new Map(), new Set());
    const file = await leave(ops, FILES, [A]);

    // Act
    const there = await leftThere({ ...ops, read: () => Promise.resolve(null) }, FILES);

    // Assert
    expect(there).toStrictEqual(new Map([[file, { rows: "every" }]]));
  });
});
