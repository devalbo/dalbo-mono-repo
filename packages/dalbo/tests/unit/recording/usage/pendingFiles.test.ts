import { describe, expect, it, vi } from "vitest";
import { type ShownWords, shownWords } from "dalbo-brands";
import type { Context } from "#src/adapters/ports.ts";
import { filePathSchema, fileTextSchema } from "dalbo-facts";
import { pendingRowOf } from "#src/recording/usage/pendingLines.ts";
import { rowsWaiting, runsWaiting } from "#src/recording/pending.ts";
import { cli } from "#tests/helpers/cli.ts";
import type { Fake, FakeOptions } from "#tests/helpers/fakeContext.ts";
import { leaveWaiting, pendingText } from "#tests/helpers/locks/pending/pendingText.ts";
import { workspace } from "#tests/helpers/sliceCommands.ts";

/** The pending files, each line one of its own (slice-033a, item 202 b). */

const PENDING = filePathSchema.parse("/home/me/.local/share/dalbo/pending/0123456789ab.jsonl");
const SAID = "dalbo: some runs were being written as this was read, so they may not be counted";

/** The files beside the pending file, each by what follows its name. */
const besideIn = (fake: Fake) =>
  [...fake.files.keys()].flatMap((path) =>
    path.startsWith(PENDING) ? [path.slice(PENDING.length)] : [],
  );

/** The `commandRan` rows SQLite holds, by command. */
const ranIn = (fake: Fake) =>
  [...fake.rows.sqlite.values()]
    .flatMap(({ fact }) => (fact.type === "commandRan" ? [String(fact.commandName)] : []))
    .toSorted();

/** What a file beside the pending file is named after it; nothing, the file itself. */
type Beside = "" | `.${"waiting" | "writing" | "draining"}-${1 | 999}-a`;

/** A fake with a read's line waiting in a file named `named` alone, as a run left it. */
const leftIn = async (named: Beside, options: FakeOptions) => {
  const fake = workspace(options);
  await cli(fake, "slices");
  const text = pendingText(fake, PENDING);
  leaveWaiting(fake, PENDING, `${PENDING}${named}`, text);
  return fake;
};

/** The same, its line cut short, as a run stopped partway leaves it. */
const tornIn = async (named: Beside) => {
  const fake = await leftIn(named, {});
  const at = `${PENDING}${named}`;
  leaveWaiting(fake, PENDING, at, String(fake.files.get(at)).slice(0, 40));
  return fake;
};

const add = (fake: Fake) => cli(fake, "slice", "add", "--name", "one");

/** `fake`, run with some of its file operations changed. */
const withFiles = (fake: Fake, files: Partial<Context["files"]>): Fake => ({
  ...fake,
  ctx: { ...fake.ctx, files: { ...fake.ctx.files, ...files } },
});

describe("a line kept", () => {
  it("is a file of its own, never added to another, its name never used twice", async () => {
    // Arrange
    const fake = workspace({});

    // Act
    await cli(fake, "slices");
    await cli(fake, "slices");

    // Assert
    const names = besideIn(fake);
    expect(names).toHaveLength(2);
    for (const name of names) expect(name).toMatch(/^\.waiting-\d+-[0-9a-f-]{36}$/u);
  });

  it("is seen only once it's whole: written under another name, then renamed", async () => {
    // Arrange
    const fake = workspace({});
    const writeText = vi.fn<typeof fake.ctx.files.writeText>(fake.ctx.files.writeText);

    // Act
    await cli(withFiles(fake, { writeText }), "slices");

    // Assert
    const written = writeText.mock.calls.map(([path]) => path.slice(PENDING.length));
    expect(written).toStrictEqual([expect.stringMatching(/^\.writing-/u)]);
  });
});

/** Each file a write takes in, by what it is. */
const TAKEN: readonly (readonly [what: ShownWords, named: Beside])[] = [
  [shownWords("the one file an older dalbo adds to"), ""],
  [shownWords("a line waiting, its run gone or not"), ".waiting-1-a"],
  [shownWords("a line whole, its run gone before it was renamed"), ".writing-999-a"],
  [shownWords("a drain, its run gone"), ".draining-999-a"],
];

/** The files a run that's still going has of its own. */
const LIVE: readonly Beside[] = [".writing-999-a", ".draining-999-a"];

describe("what a write takes", () => {
  it.each(TAKEN)("%s", async (_what, named) => {
    // Arrange
    const fake = await leftIn(named, {});

    // Act
    await add(fake);

    // Assert
    expect(ranIn(fake)).toStrictEqual(["slice add", "slices"]);
    expect(besideIn(fake)).toStrictEqual([]);
  });

  it("not one a live run is writing or draining", async () => {
    // Act, Assert
    for (const named of LIVE) {
      const fake = await leftIn(named, { running: [999] });
      await add(fake);
      expect(ranIn(fake)).toStrictEqual(["slice add"]);
      expect(besideIn(fake)).toStrictEqual([named]);
    }
  });

  it("not another repo's, nor a file named otherwise beside it", async () => {
    // Arrange
    const fake = await leftIn(".waiting-1-a", {});
    const others = [PENDING.replace("0123456789ab", "ffffffffffff"), `${PENDING}.other`];
    for (const path of others) fake.files.set(path, "theirs\n");

    // Act
    await add(fake);

    // Assert
    expect(ranIn(fake)).toStrictEqual(["slice add", "slices"]);
    expect(others.map((path) => fake.files.get(path))).toStrictEqual(["theirs\n", "theirs\n"]);
  });
});

describe("what a write does with a torn line, and with another author's", () => {
  it("removes a torn line, its run gone, and nothing is refused for it", async () => {
    // Arrange
    const fake = await tornIn(".writing-999-a");

    // Act, Assert
    const added = await add(fake);
    expect(added.code).toBe(0);
    expect(ranIn(fake)).toStrictEqual(["slice add"]);
    expect(besideIn(fake)).toStrictEqual([]);
  });

  it("puts another author's lines back, and stopped before its drains are gone, leaves a row twice, counted once", async () => {
    // Arrange
    const fake = await leftIn(".waiting-1-a", {});
    const stopped = withFiles(fake, { remove: () => Promise.reject(new Error("stopped")) });

    // Act, Assert
    await expect(
      cli(stopped, "slice", "add", "--name", "one", "--author", "cl-rv1"),
    ).rejects.toThrow("stopped");
    // the drain, the row put back from it, and the stopped run's own
    expect(besideIn(fake).map((name) => name.split("-")[0])).toStrictEqual([
      ".draining",
      ".waiting",
      ".waiting",
    ]);

    // Arrange
    fake.printed.length = 0;

    // Act
    await cli(fake, "usage", "--command", "slices");

    // Assert
    expect(fake.printed[0]).toMatch(/^slices +1 /mu);
  });
});

/** `fake`, where another's write settles what waits as the first of its files is read. */
const settledBetween = (fake: Fake): Fake => {
  const settle = vi.fn<() => ReturnType<typeof add>>(() => add(fake));
  return withFiles(fake, {
    readText: async (path) => {
      if (path.startsWith(PENDING) && settle.mock.calls.length === 0) await settle();
      return fake.ctx.files.readText(path);
    },
  });
};

/** `fake`'s reading, but a file whose name ends `end` is gone by the time it's read. */
const goneAt =
  (fake: Fake, end: "-b"): Context["files"]["readText"] =>
  (path) =>
    path.endsWith(end)
      ? Promise.reject(Object.assign(new Error("gone"), { code: "ENOENT" }))
      : fake.ctx.files.readText(path);

describe("what a view sees", () => {
  it("a run a write settles between its two looks, once (case 16)", async () => {
    // Arrange
    const fake = await leftIn(".waiting-1-a", {});
    const reading = settledBetween(fake);
    fake.printed.length = 0;

    // Act
    await cli(reading, "usage", "--command", "slices");

    // Assert
    expect(fake.printed.at(-1)).toMatch(/^slices +1 /mu);
    expect(fake.printedError).toStrictEqual([]);
  });

  it("what's there after five looks, a file gone at each, and says so (case 17)", async () => {
    // Arrange
    const fake = await leftIn(".waiting-1-a", {});
    fake.files.set(`${PENDING}.waiting-1-b`, "");
    const list = vi.fn<typeof fake.ctx.files.list>(fake.ctx.files.list);
    const { ctx } = withFiles(fake, { list, readText: goneAt(fake, "-b") });

    // Act, Assert
    await expect(runsWaiting(ctx, PENDING)).resolves.toHaveLength(1);
    expect(list).toHaveBeenCalledTimes(5);
    expect(fake.printedError).toStrictEqual([SAID]);
    // `poll` and `receipts` count no runs, so they say nothing of it
    await expect(rowsWaiting(ctx, PENDING)).resolves.toHaveLength(1);
    expect(fake.printedError).toStrictEqual([SAID]);
  });

  it("not a line still being written; and a file it can't read is thrown", async () => {
    // Act, Assert
    const left = await leftIn(".writing-1-a", {});
    await expect(rowsWaiting(left.ctx, PENDING)).resolves.toStrictEqual([]);

    // Arrange
    const fake = await leftIn(".waiting-1-a", {});
    const { ctx } = withFiles(fake, { readText: () => Promise.reject(new Error("EACCES")) });

    // Act, Assert
    await expect(rowsWaiting(ctx, PENDING)).rejects.toThrow("EACCES");
  });
});

describe("a line, read back", () => {
  it("from before slice-033a has no locks, read as null, and is written with none (case 15)", async () => {
    // Arrange
    const fake = await leftIn("", {});
    const line = pendingText(fake, PENDING).trim();

    // Assert
    expect(line).not.toContain("locks");

    // Act, Assert
    expect(pendingRowOf(fileTextSchema.parse(line))?.locks).toBeNull();
  });

  it("keeps the measures it has, through another author's write", async () => {
    // Arrange
    const fake = await leftIn("", {});
    const locks = {
      measures: [{ measureName: "folder-lock-waited", measuredValue: 3, measureUnit: "ms" }],
      missing: null,
    };
    const line = JSON.stringify({ ...JSON.parse(pendingText(fake, PENDING)), locks });
    fake.files.set(PENDING, `${line}\n`);

    // Act
    await cli(fake, "slice", "add", "--name", "one", "--author", "cl-rv1");

    // Assert
    expect(
      pendingRowOf(fileTextSchema.parse(pendingText(fake, PENDING).trim()))?.locks,
    ).toStrictEqual(locks);
  });
});
