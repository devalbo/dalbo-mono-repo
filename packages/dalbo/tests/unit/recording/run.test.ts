import { object } from "@optique/core";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { commandNameSchema } from "../../../src/facts/kinds/brands.ts";
import { agentSchema } from "../../../src/facts/sliceSchema.ts";
import { JSONL_FS, repoIdSchema } from "../../../src/facts/storeWhere.ts";
import { refuse } from "../../../src/cli/args.ts";
import { runRecorded } from "../../../src/recording/run.ts";
import { cli } from "../../helpers/cli.ts";
import { type Fake, type FakeOptions, workspaceFiles } from "../../helpers/fakeContext.ts";
import { IN_REPO, workspace } from "../../helpers/sliceCommands.ts";
import { TRIO_SEEN } from "../../helpers/trio.ts";
import type { Ran } from "../../../src/recording/row.ts";
import { cliWordSchema, usageSchema } from "../../../src/cli/words.ts";
import { joined } from "../../helpers/parts.ts";

/**
 * A command's run, recorded (slice-013a, Designs 2, 7, 9, 18 and 24 as amended): a write's row in
 * its own write, a read's to the pending file, written in at its author's next write.
 */

/** A command run by hand, through `runRecorded` alone: no options, none of the four. */
const TRY_IT: Ran = {
  name: commandNameSchema.parse("try it"),
  options: object({}),
  read: true,
  words: ["try", "it"].map((word) => cliWordSchema.parse(word)),
  usage: usageSchema.parse("usage"),
  why: null,
  program: "dalbo",
  inRun: null,
};

const PENDING = "/home/me/.local/share/dalbo/pending/0123456789ab.jsonl";

const pendingLine = z.looseObject({
  fact: z.record(z.string(), z.unknown()),
  missing: z.unknown(),
});

/** The pending file's rows, as JSON. */
const pendingIn = (fake: Fake) =>
  (fake.files.get(PENDING) ?? "")
    .split("\n")
    .filter((line) => line !== "")
    .map((line) => pendingLine.parse(JSON.parse(line)));

/** The `commandRan` rows a store holds, by command and outcome. */
const ranIn = (fake: Fake, store: "sqlite" | "evolu") =>
  [...fake.rows[store].values()].flatMap(({ fact }) =>
    fact.type === "commandRan" ? [`${String(fact.commandName)} ${fact.commandOutcome}`] : [],
  );

describe("a read's row, pending until its author's next write", () => {
  it("keeps a read's row in the pending file, then writes it in with the next write, its own beside it", async () => {
    const fake = workspace();
    expect((await cli(fake, "slices")).code).toBe(0);
    expect(ranIn(fake, "sqlite")).toEqual([]);
    expect(pendingIn(fake)).toMatchObject([
      {
        fact: { commandName: "slices", commandOutcome: "done", commandTyped: "dalbo slices" },
        missing: null,
      },
    ]);
    expect((await cli(fake, "slice", "add", "--name", "one")).code).toBe(0);
    expect(ranIn(fake, "sqlite").toSorted()).toEqual(["slice add done", "slices done"]);
    expect(ranIn(fake, "evolu").toSorted()).toEqual(["slice add done", "slices done"]);
    expect(pendingIn(fake)).toEqual([]);
  });

  it("leaves another author's rows for theirs, and keeps a refused write's row with its code", async () => {
    const fake = workspace();
    await cli(fake, "slices", "--author", "cl-rv1");
    expect((await cli(fake, "slice", "set", "slice-404", "--state", "building")).code).toBe(2);
    await cli(fake, "slice", "add", "--name", "one");
    expect(ranIn(fake, "sqlite").toSorted()).toEqual(["slice add done", "slice set refused"]);
    expect(pendingIn(fake)).toMatchObject([{ fact: { commandName: "slices" } }]);
    const set = [...fake.rows.sqlite.values()].find(
      ({ fact }) => fact.type === "commandRan" && fact.commandName === "slice set",
    );
    expect(set?.fact).toMatchObject({ refusalCode: "SLICE_NOT_FOUND" });
  });
});

describe("a row from before slice-012a, scrubbed as it's drained (slice-012a, Design 4)", () => {
  it("scrubs a pending row's line, what it resolved to and why, as it's written in", async () => {
    const fake = workspace();
    await cli(fake, "slices", "--because", "first");
    expect((await cli(fake, "slices", "--rely", "hunter2")).code).toBe(2);
    const old = (fake.files.get(PENDING) ?? "")
      .replaceAll('"dalbo slices', joined('"dalbo slices --relay ws', "://me:pw@host"))
      .replace('"first"', joined('"p', 'assword=hunter2"'));
    fake.files.set(PENDING, old);
    await cli(fake, "slice", "add", "--name", "one");
    const slices = [...fake.rows.sqlite.values()].find(
      ({ fact }) => fact.type === "commandRan" && fact.commandName === "slices",
    );
    expect(slices?.fact).toMatchObject({
      // the relay refuses an address with a login, so the line isn't read: --because's text withheld (A5)
      commandTyped: 'dalbo slices --relay "<withheld: a relay address>" --because <withheld>',
      invokedBecause: "password=<withheld: a named secret>",
    });
    expect(JSON.stringify(slices?.fact)).not.toContain("hunter2");
    expect(JSON.stringify(slices?.fact)).not.toContain("me:pw");
    const refused = [...fake.rows.sqlite.values()].find(
      ({ fact }) => fact.type === "commandRan" && fact.resolvedToCommand === null,
    );
    expect(refused?.fact).toMatchObject({
      commandTyped: 'dalbo slices --relay "<withheld: a relay address>" --rely <withheld>',
    });
  });
});

describe("a long line at the drain (slice-012a, cl-rv1's V1)", () => {
  it("keeps a line cut inside a quote as its command, not withheld whole", async () => {
    const fake = workspace();
    await cli(fake, "slices");
    // As an older dalbo kept a long line: cut at 8,000 inside its quote.
    const cutLine = `dalbo slices --owner cl-vk7 "x ${"a".repeat(7960)}`;
    fake.files.set(
      PENDING,
      (fake.files.get(PENDING) ?? "").replace('"dalbo slices"', JSON.stringify(cutLine)),
    );
    await cli(fake, "slice", "add", "--name", "one");
    const slices = [...fake.rows.sqlite.values()].find(
      ({ fact }) => fact.type === "commandRan" && fact.commandName === "slices",
    );
    expect(slices?.fact).toMatchObject({ commandTyped: "dalbo slices --owner cl-vk7 <withheld>" });
  });
});

describe("rows a store is still missing, and what's carried", () => {
  it("on one store of the pair, keeps what the other is missing pending, till a write reaches it", async () => {
    const fake = workspace({ store: "sqlite" });
    await cli(fake, "slice", "add", "--name", "one");
    await cli(fake, "slice", "add", "--name", "two");
    expect(ranIn(fake, "sqlite")).toEqual(["slice add done", "slice add done"]);
    expect(pendingIn(fake)).toMatchObject([
      { fact: { commandName: "slice add" }, missing: ["evolu"] },
      { fact: { commandName: "slice add" }, missing: ["evolu"] },
    ]);
  });

  it("drops a torn line, and keeps a write that wrote nothing as a read", async () => {
    const fake = workspace();
    fake.files.set(PENDING, '{"fact": {"type": "commandRan"');
    await cli(fake, "slice", "add", "--name", "one");
    await cli(fake, "slice", "set", "slice-001", "--state", "building");
    await cli(fake, "slice", "set", "slice-001", "--state", "building");
    expect(ranIn(fake, "sqlite").toSorted()).toEqual(["slice add done", "slice set done"]);
    expect(pendingIn(fake)).toMatchObject([{ fact: { commandName: "slice set" } }]);
  });
});

describe("a drain left behind by a run that's gone (slice-012b, Design 6)", () => {
  const DRAIN = `${PENDING}.draining-999-left`;

  /** A read by each of two authors, their rows in a drain of run 999's, as a run killed partway leaves it. */
  const leftAt = async (options: FakeOptions = {}) => {
    const fake = workspace(options);
    await cli(fake, "slices");
    await cli(fake, "slices", "--author", "cl-rv1");
    fake.files.set(DRAIN, fake.files.get(PENDING) ?? "");
    fake.files.delete(PENDING);
    return fake;
  };

  it("is taken in by the next write: its author's rows written, another's put back, the drain gone", async () => {
    const fake = await leftAt();
    await cli(fake, "slice", "add", "--name", "one");
    expect(ranIn(fake, "sqlite").toSorted()).toEqual(["slice add done", "slices done"]);
    expect(pendingIn(fake)).toMatchObject([{ fact: { commandName: "slices" } }]);
    expect([...fake.files.keys()].filter((file) => file.includes(".draining-"))).toEqual([]);
  });

  it("is left while its run still runs, as is a file that names no run", async () => {
    const fake = await leftAt({ running: [999] });
    fake.files.set(`${PENDING}.draining-left`, "");
    await cli(fake, "slice", "add", "--name", "one");
    expect(ranIn(fake, "sqlite")).toEqual(["slice add done"]);
    expect([fake.files.has(DRAIN), fake.files.has(`${PENDING}.draining-left`)]).toEqual([
      true,
      true,
    ]);
  });

  it("is left to the run that moved it first", async () => {
    const fake = await leftAt();
    const files = { ...fake.ctx.files, rename: () => Promise.reject(new Error("ENOENT")) };
    await cli({ ...fake, ctx: { ...fake.ctx, files } }, "slice", "add", "--name", "one");
    expect(ranIn(fake, "sqlite")).toEqual(["slice add done"]);
    expect(fake.files.has(DRAIN)).toBe(true);
  });
});

describe("a run's rows over the trio (slice-003a3, part 5)", () => {
  it("names the JSON store among those a row is missing, and the trio's next write carries it in", async () => {
    const alone = workspace({ store: "sqlite", seen: TRIO_SEEN });
    await cli(alone, "slice", "add", "--name", "one");
    expect(pendingIn(alone)).toMatchObject([
      { fact: { commandName: "slice add" }, missing: ["evolu", JSONL_FS] },
    ]);
    const trio = workspace({ seen: TRIO_SEEN });
    trio.files.set(PENDING, alone.files.get(PENDING) ?? "");
    expect((await cli(trio, "slice", "add", "--name", "two")).code).toBe(0);
    const json = await trio.json.open(agentSchema.parse("cl-vk7"));
    expect(await json.list("commandRan")).toHaveLength(2);
    expect(ranIn(trio, "sqlite")).toEqual(["slice add done", "slice add done"]);
    expect(ranIn(trio, "evolu")).toHaveLength(2);
    expect(pendingIn(trio)).toEqual([]);
    expect(trio.printed.join("\n")).toContain(" to sqlite, evolu and json");
  });
});

describe("words dalbo can't read (chosen 5 and 6)", () => {
  it("keeps a usage error and a value it can't read by the command named, a word it doesn't know by none", async () => {
    const fake = workspace();
    await cli(fake, "slices", "--frob");
    await cli(fake, "slices", "--state", "nowhere");
    await cli(fake, "frobnicate");
    await cli(fake, "slice", "frob");
    expect(pendingIn(fake).map(({ fact }) => [fact.commandName, fact.refusalCode])).toEqual([
      ["slices", null],
      ["slices", "VALUE_INVALID"],
      [null, null],
      [null, null],
    ]);
  });
});

describe("runs that keep nothing, or can't keep it", () => {
  it("keeps nothing with no author, nor outside a repo", async () => {
    const unsigned = workspace({ author: undefined });
    await cli(unsigned, "slices");
    expect(unsigned.files.has(PENDING)).toBe(false);
    const outside = workspace({ files: {} });
    await cli(outside, "slices");
    expect(outside.files.has(PENDING)).toBe(false);
    expect(outside.printedError).toEqual([]);
  });

  it("says once when the row can't be kept, the exit the command's", async () => {
    const fake = workspace({ readOnly: ["/home/me/.local/share/dalbo/pending"] });
    expect((await cli(fake, "slices")).code).toBe(0);
    expect(fake.printedError).toEqual([
      "dalbo: this command wasn't recorded: Error: EACCES: permission denied, open '/home/me/.local/share/dalbo/pending/0123456789ab.jsonl'",
    ]);
  });
});

describe("a run called by hand: its writes, and a throw", () => {
  it("carries its own row in its first write alone", async () => {
    const fake = workspace();
    const carried: number[] = [];
    await runRecorded(
      fake.ctx,
      IN_REPO,
      TRY_IT,
      {},
      async (ctx) => {
        for (let write = 0; write < 2; write += 1) {
          const joining = await ctx.recording?.joining({
            me: agentSchema.parse("devalbo"),
            repoId: repoIdSchema.parse("0123456789ab"),
            into: ["sqlite"],
            holds: ["sqlite"],
          });
          carried.push(joining?.facts.length ?? -1);
          await joining?.settle(true);
        }
        return 0;
      },
      refuse,
    );
    expect(carried).toEqual([1, 0]);
    expect(pendingIn(fake)).toEqual([]);
  });

  it("keeps a throw as failed, and passes it on", async () => {
    const fake = workspace({ files: workspaceFiles() });
    await expect(
      runRecorded(fake.ctx, IN_REPO, TRY_IT, {}, () => Promise.reject(new Error("broke")), refuse),
    ).rejects.toThrow("broke");
    expect(pendingIn(fake)).toMatchObject([
      {
        fact: {
          commandName: "try it",
          commandOutcome: "failed",
          resolvedToCommand: "dalbo try it",
        },
      },
    ]);
  });
});
