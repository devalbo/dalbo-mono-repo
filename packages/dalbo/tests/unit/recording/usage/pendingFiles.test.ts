import { describe, expect, it } from "vitest";
import { type Context } from "../../../../src/adapters/ports.ts";
import { filePathSchema, fileTextSchema } from "../../../../src/facts/basics/paths.ts";
import { pendingRowOf } from "../../../../src/recording/usage/pendingLines.ts";
import { rowsWaiting, runsWaiting } from "../../../../src/recording/pending.ts";
import { cli } from "../../../helpers/cli.ts";
import type { Fake, FakeOptions } from "../../../helpers/fakeContext.ts";
import { leaveWaiting, pendingText } from "../../../helpers/locks/pending/pendingText.ts";
import { workspace } from "../../../helpers/sliceCommands.ts";

/** The pending files, each line one of its own (slice-033a, item 202 b). */

const PENDING = filePathSchema.parse("/home/me/.local/share/dalbo/pending/0123456789ab.jsonl");
const SAID = "dalbo: some runs were being written as this was read, so they may not be counted";

const besideIn = (fake: Fake): readonly string[] =>
  [...fake.files.keys()].flatMap((path) =>
    path.startsWith(PENDING) ? [path.slice(PENDING.length)] : [],
  );

/** The `commandRan` rows SQLite holds, by command. */
const ranIn = (fake: Fake): readonly string[] =>
  [...fake.rows.sqlite.values()]
    .flatMap(({ fact }) => (fact.type === "commandRan" ? [String(fact.commandName)] : []))
    .toSorted();

/** A fake with a read's line waiting in a file named `named` alone, as a run left it. */
const leftIn = async (named: string, options: FakeOptions = {}, torn = 0) => {
  const fake = workspace(options);
  await cli(fake, "slices");
  const text = pendingText(fake, PENDING);
  leaveWaiting(fake, PENDING, `${PENDING}${named}`, torn === 0 ? text : text.slice(0, torn));
  return fake;
};

const add = (fake: Fake, name = "one") => cli(fake, "slice", "add", "--name", name);

/** `fake`, run with some of its file operations changed. */
const withFiles = (fake: Fake, files: Partial<Context["files"]>): Fake => ({
  ...fake,
  ctx: { ...fake.ctx, files: { ...fake.ctx.files, ...files } },
});

describe("a line kept", () => {
  it("is a file of its own, never added to another, its name never used twice", async () => {
    const fake = workspace();
    await cli(fake, "slices");
    await cli(fake, "slices");
    const names = besideIn(fake);
    expect(names).toHaveLength(2);
    for (const name of names) expect(name).toMatch(/^\.waiting-\d+-[0-9a-f-]{36}$/u);
  });

  it("is seen only once it's whole: written under another name, then renamed", async () => {
    const fake = workspace();
    const writes: string[] = [];
    await cli(
      withFiles(fake, {
        writeText: (path, text) => {
          writes.push(path.slice(PENDING.length));
          return fake.ctx.files.writeText(path, text);
        },
      }),
      "slices",
    );
    expect(writes).toEqual([expect.stringMatching(/^\.writing-/u)]);
  });
});

describe("what a write takes", () => {
  it.each([
    ["the one file an older dalbo adds to", ""],
    ["a line waiting, its run gone or not", ".waiting-1-a"],
    ["a line whole, its run gone before it was renamed", ".writing-999-a"],
    ["a drain, its run gone", ".draining-999-a"],
  ])("%s", async (_what, named) => {
    const fake = await leftIn(named);
    await add(fake);
    expect(ranIn(fake)).toEqual(["slice add", "slices"]);
    expect(besideIn(fake)).toEqual([]);
  });

  it("not one a live run is writing or draining", async () => {
    for (const named of [".writing-999-a", ".draining-999-a"]) {
      const fake = await leftIn(named, { running: [999] });
      await add(fake);
      expect(ranIn(fake)).toEqual(["slice add"]);
      expect(besideIn(fake)).toEqual([named]);
    }
  });

  it("not another repo's, nor a file named otherwise beside it", async () => {
    const fake = await leftIn(".waiting-1-a");
    const others = [PENDING.replace("0123456789ab", "ffffffffffff"), `${PENDING}.other`];
    for (const path of others) fake.files.set(path, "theirs\n");
    await add(fake);
    expect(ranIn(fake)).toEqual(["slice add", "slices"]);
    expect(others.map((path) => fake.files.get(path))).toEqual(["theirs\n", "theirs\n"]);
  });
});

describe("what a write does with a torn line, and with another author's", () => {
  it("removes a torn line, its run gone, and nothing is refused for it", async () => {
    const fake = await leftIn(".writing-999-a", {}, 40);
    expect((await add(fake)).code).toBe(0);
    expect(ranIn(fake)).toEqual(["slice add"]);
    expect(besideIn(fake)).toEqual([]);
  });

  it("puts another author's lines back, and stopped before its drains are gone, leaves a row twice, counted once", async () => {
    const fake = await leftIn(".waiting-1-a");
    const stopped = withFiles(fake, { remove: () => Promise.reject(new Error("stopped")) });
    await expect(
      cli(stopped, "slice", "add", "--name", "one", "--author", "cl-rv1"),
    ).rejects.toThrow("stopped");
    // the drain, the row put back from it, and the stopped run's own
    expect(besideIn(fake).map((name) => name.split("-")[0])).toEqual([
      ".draining",
      ".waiting",
      ".waiting",
    ]);
    fake.printed.length = 0;
    await cli(fake, "usage", "--command", "slices");
    expect(fake.printed[0]).toMatch(/^slices +1 /mu);
  });
});

describe("what a view sees", () => {
  it("a run a write settles between its two looks, once (case 16)", async () => {
    const fake = await leftIn(".waiting-1-a");
    let looks = 0;
    const reading = withFiles(fake, {
      readText: async (path) => {
        if (path.startsWith(PENDING)) {
          looks += 1;
          if (looks === 1) await add(fake);
        }
        return fake.ctx.files.readText(path);
      },
    });
    fake.printed.length = 0;
    await cli(reading, "usage", "--command", "slices");
    expect(fake.printed.at(-1)).toMatch(/^slices +1 /mu);
    expect(fake.printedError).toEqual([]);
  });

  it("what's there after five looks, a file gone at each, and says so (case 17)", async () => {
    const fake = await leftIn(".waiting-1-a");
    fake.files.set(`${PENDING}.waiting-1-b`, "");
    let lists = 0;
    const ctx = withFiles(fake, {
      list: (folder) => {
        lists += 1;
        return fake.ctx.files.list(folder);
      },
      readText: (path) =>
        path.endsWith("-b")
          ? Promise.reject(Object.assign(new Error("gone"), { code: "ENOENT" }))
          : fake.ctx.files.readText(path),
    }).ctx;
    expect(await runsWaiting(ctx, PENDING)).toHaveLength(1);
    expect(lists).toBe(5);
    expect(fake.printedError).toEqual([SAID]);
    // `poll` and `receipts` count no runs, so they say nothing of it
    expect(await rowsWaiting(ctx, PENDING)).toHaveLength(1);
    expect(fake.printedError).toEqual([SAID]);
  });

  it("not a line still being written; and a file it can't read is thrown", async () => {
    expect(await rowsWaiting((await leftIn(".writing-1-a")).ctx, PENDING)).toEqual([]);
    const fake = await leftIn(".waiting-1-a");
    const { ctx } = withFiles(fake, { readText: () => Promise.reject(new Error("EACCES")) });
    await expect(rowsWaiting(ctx, PENDING)).rejects.toThrow("EACCES");
  });
});

describe("a line, read back", () => {
  it("from before slice-033a has no locks, read as null, and is written with none (case 15)", async () => {
    const fake = await leftIn("");
    const line = pendingText(fake, PENDING).trim();
    expect(line).not.toContain("locks");
    expect(pendingRowOf(fileTextSchema.parse(line))?.locks).toBeNull();
  });

  it("keeps the measures it has, through another author's write", async () => {
    const fake = await leftIn("");
    const locks = {
      measures: [{ measureName: "folder-lock-waited", measuredValue: 3, measureUnit: "ms" }],
      missing: null,
    };
    const line = JSON.stringify({ ...JSON.parse(pendingText(fake, PENDING)), locks });
    fake.files.set(PENDING, `${line}\n`);
    await cli(fake, "slice", "add", "--name", "one", "--author", "cl-rv1");
    expect(pendingRowOf(fileTextSchema.parse(pendingText(fake, PENDING).trim()))?.locks).toEqual(
      locks,
    );
  });
});
