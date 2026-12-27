import { dalbo, freshWorkspace, type RealRun } from "#tests/helpers/realDalbo.ts";
import { describe, expect, it, vi } from "vitest";
import { type FactTypeName, factTypeNameSchema, type FilePath, filePathSchema } from "dalbo-facts";
import { readdir, readFile, stat } from "node:fs/promises";
import { join } from "node:path";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";

/**
 * Real dalbos at once on one store, each reading with no lock and deciding under it (slice-033c, Designs 2 and 13a): whatever order they
 * come in, each decides by what's there, and its pages are there as it ends.
 */

// Each case starts some ten dalbos.
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

type Words = Parameters<typeof dalbo>[1];
type Word = Words[number];

/** As many at once as a repo has clankers; more would try the machine's speed, which is for the stress cases. */
const FIVE: readonly Word[] = ["one", "two", "three", "four", "five"];

interface Opened {
  readonly root: FilePath;
  readonly run: (by: Word, ...words: Words) => Promise<RealRun>;
}

/** A workspace whose JSON store and pages are in `records`, and what runs dalbo there. */
const opened = async (): Promise<Opened> => {
  const workspace = await freshWorkspace();
  const run: Opened["run"] = (by, ...words) => dalbo(workspace, words, { DALBO_AUTHOR: by });
  const init = await run("devalbo", "init", "--store", "jsonl-fs", "--root", "records");
  expect(init).toMatchObject({ code: 0 });
  return { run, root: filePathSchema.parse(join(workspace, "records")) };
};

/** How many rows of a type there are, by the logs themselves. */
const countIn = async (root: FilePath, type: FactTypeName) => {
  const files = await readdir(join(root, "store"), { recursive: true });
  const logs = files.filter((file) => file.endsWith(".log.jsonl"));
  const texts = await Promise.all(logs.map((log) => readFile(join(root, "store", log), "utf8")));
  return texts.join("").split(`"type":"${type}"`).length - 1;
};

/** What ended, and how long its page was at that moment: nothing, and it wasn't there. */
const pageAtItsEnd = async (root: FilePath, ran: Promise<RealRun>) => {
  const { code, stdout } = await ran;
  const [slice = "no slice said"] = /slice-\d+/u.exec(stdout) ?? [];
  const { size } = await stat(join(root, "slices", slice, "slice.md"));
  return { code, slice, isThere: size > 0 };
};

/** That every page is as the rows make it, and nothing is left to be paged. */
const expectPagesRight = async ({ run, root }: Opened): Promise<void> => {
  const checked = await run("cl-a", "pages", "render", "--check");
  const files = await readdir(join(root, "store"), { recursive: true });
  expect(checked).toMatchObject({ code: 0 });
  expect(files.filter((file) => /pages-to-write.|pages-stale/u.test(file))).toStrictEqual([]);
};

const LABELLED = factTypeNameSchema.parse("rowLabelled");
const BUILDING: Words = ["slice", "set", "slice-001", "--state", "building"];

describe("five slices added at once, beside a render of every page", () => {
  it("each has a number of its own, and its page as it ends; and every page is right after", async () => {
    // Arrange
    const store = await opened();

    // Act
    const rendering = store.run("cl-r", "pages", "render");
    const added = await Promise.all(
      FIVE.map((name) => pageAtItsEnd(store.root, store.run(name, "slice", "add", "--name", name))),
    );
    const rendered = await rendering;

    // Assert
    expect(added.toSorted((a, b) => a.slice.localeCompare(b.slice))).toStrictEqual(
      ["slice-001", "slice-002", "slice-003", "slice-004", "slice-005"].map((slice) => ({
        code: 0,
        slice,
        isThere: true,
      })),
    );
    expect(rendered).toMatchObject({ code: 0 });
    await expectPagesRight(store);
  });
});

describe("five messages sent at once by one agent", () => {
  it("each has a number of its own, and its file", async () => {
    // Arrange
    const store = await opened();

    // Act
    const sent = await Promise.all(
      FIVE.map((text) => store.run("cl-a", "sliks", "tx", text, "--to", "cl-b")),
    );
    const files = await readdir(join(store.root, "sliks", "messages", "by-cl-a"));

    // Assert
    expect(sent.map(({ code }) => code)).toStrictEqual([0, 0, 0, 0, 0]);
    expect(files.filter((file) => file.startsWith("msg-")).toSorted()).toStrictEqual([
      "msg-1.md",
      "msg-2.md",
      "msg-3.md",
      "msg-4.md",
      "msg-5.md",
    ]);
    await expectPagesRight(store);
  });
});

describe("one label given five times at once", () => {
  it("is kept once, and the four others are told it's been said", async () => {
    // Arrange
    const store = await opened();
    await store.run("cl-a", "sliks", "tx", "hello", "--to", "cl-b");
    // Sending keeps a label of its own.
    const before = await countIn(store.root, LABELLED);

    // Act
    const said = await Promise.all(
      FIVE.map(() => store.run("cl-b", "label", "cl-a/1", "accepted")),
    );
    const kept = await countIn(store.root, LABELLED);

    // Assert
    expect(said.filter(({ code }) => code === 0)).toHaveLength(1);
    expect(said.filter(({ stdout }) => stdout.includes("ALREADY_SAID"))).toHaveLength(4);
    expect(kept - before).toBe(1);
  });
});

describe("one slice moved five times at once", () => {
  it("to one state: it's written once, and the others say it's there already", async () => {
    // Arrange
    const store = await opened();
    await store.run("cl-a", "slice", "add", "--name", "first");

    // Act
    const moved = await Promise.all(FIVE.map((by) => store.run(by, ...BUILDING)));
    const kept = await countIn(store.root, factTypeNameSchema.parse("sliceStateSet"));

    // Assert
    expect(moved.map(({ code }) => code)).toStrictEqual([0, 0, 0, 0, 0]);
    expect(
      moved.filter(({ stdout, stderr }) => `${stdout}${stderr}`.includes("already")),
    ).toHaveLength(4);
    expect(kept).toBe(1);
    await expectPagesRight(store);
  });
});
