import {
  countIn,
  expectPagesRight,
  FIVE,
  opened,
  type Words,
} from "#tests/helpers/across/atOnce.ts";
import { describe, expect, it, vi } from "vitest";
import { factTypeNameSchema, type FilePath } from "dalbo-facts";
import { readdir, stat } from "node:fs/promises";
import { join } from "node:path";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import type { CommitMade } from "#tests/helpers/git/gitByHand.ts";
import type { RealRun } from "#tests/helpers/realDalbo.ts";

/**
 * Real dalbos at once on one store, each reading with no lock and deciding under it (slice-033c, Designs 2 and 13a): whatever order they
 * come in, each decides by what's there, and its pages are there as it ends.
 */

// Each case starts some ten dalbos.
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

/** What ended, and how long its page was at that moment: nothing, and it wasn't there. */
const pageAtItsEnd = async (root: FilePath, ran: Promise<RealRun>) => {
  const { code, stdout } = await ran;
  const [slice = "no slice said"] = /slice-\d+/u.exec(stdout) ?? [];
  const { size } = await stat(join(root, "slices", slice, "slice.md"));
  return { code, slice, isThere: size > 0 };
};

const LABELLED = factTypeNameSchema.parse("rowLabelled");
const CHECKPOINT: Words = ["records", "checkpoint", "--subject", "slice-001 records: at once"];
const BUILDING: Words = ["slice", "set", "slice-001", "--state", "building"];

describe(
  "five slices added at once, beside a render of every page",
  { tags: ["joins:another-dalbo+dalbo"] },
  () => {
    it("each has a number of its own, and its page as it ends; and every page is right after", async () => {
      // Arrange
      const store = await opened();

      // Act
      const rendering = store.run("cl-r", "pages", "render");
      const added = await Promise.all(
        FIVE.map((name) =>
          pageAtItsEnd(store.root, store.run(name, "slice", "add", "--name", name)),
        ),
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
  },
);

/** The slices a commit's slice log has added, and those it has a page of. */
const slicesIn = ({ files }: CommitMade) => {
  const texts = [...files].filter(([path]) => path.endsWith(".log.jsonl")).map(([, text]) => text);
  const added = texts.join("\n").matchAll(/"sliceId":"(?<slice>slice-\d+)"/gu);
  const paged = [...files.keys()].flatMap(
    (path) => /slices\/(?<slice>slice-\d+)\/slice\.md$/u.exec(path)?.[1] ?? [],
  );
  return { added: new Set([...added].map(([, slice]) => slice)), paged: new Set(paged) };
};

describe("checkpoints made while slices are added", { tags: ["joins:another-dalbo+dalbo"] }, () => {
  it("have each slice's row and its page, or neither; and every page is right after", async () => {
    // Arrange
    const store = await opened();
    await store.run("cl-a", "slice", "add", "--name", "first");

    // Act
    const adding = FIVE.map((name) => store.run(name, "slice", "add", "--name", name));
    const first = await store.run("cl-r", ...CHECKPOINT);
    const second = await store.run("cl-r", ...CHECKPOINT);
    const added = await Promise.all(adding);
    const last = await store.run("cl-r", ...CHECKPOINT);
    const commits = await store.git.commits();
    const made = commits.map((commit) => slicesIn(commit));

    // Assert
    expect([first, second, last].map(({ stderr }) => stderr)).toStrictEqual(["", "", ""]);
    expect(added.map(({ code }) => code)).toStrictEqual([0, 0, 0, 0, 0]);
    expect(made.length).toBeGreaterThan(0);
    for (const each of made) expect(each.paged).toStrictEqual(each.added);
    await expectPagesRight(store);
  });
});

describe("five messages sent at once by one agent", { tags: ["joins:another-dalbo+dalbo"] }, () => {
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

describe("one label given five times at once", { tags: ["joins:another-dalbo+dalbo"] }, () => {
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

describe("one slice moved five times at once", { tags: ["joins:another-dalbo+dalbo"] }, () => {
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
