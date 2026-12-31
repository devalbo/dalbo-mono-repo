import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { assignSlice, defineSlice } from "#src/commands/sliceAdd.ts";
import { type DalboFacts, FACT_TYPES, type FactType, type fileTextSchema } from "dalbo-facts";
import { columnsOf, exportFacts } from "#src/commands/store/export.ts";
import { sha256Of } from "#src/facts/export/manifest.ts";
import { filesOf } from "#src/facts/export/zip.ts";
import { idOf, sliceAddedFact, stateSetFact } from "dalbo-facts/shared-test";
import { cli } from "#tests/helpers/cli.ts";
import { path, seedBoth } from "#tests/helpers/fakeContext.ts";
import {
  asked,
  CLANKER,
  id,
  IN_REPO,
  READ,
  WRITE,
  workspace,
} from "#tests/helpers/sliceCommands.ts";

const ZIP = "/repo/packages/p/facts.zip";
const text = (words: z.input<typeof fileTextSchema> | undefined) => new TextEncoder().encode(words);

/** The zip written, each file's name to its text; the test fails where there's none, or it can't be read. */
const written = (fake: ReturnType<typeof workspace>) => {
  const read = filesOf(fake.bytes.get(ZIP) ?? text(""));
  if (read.is !== "read") throw new Error(`no zip to read at ${ZIP}`);
  return Object.fromEntries(
    read.files.map(({ name, bytes }) => [name, new TextDecoder().decode(bytes)]),
  );
};

/** A file of the zip's, a line at a time, the one its heads are on first. */
const linesOf = (
  fake: ReturnType<typeof workspace>,
  name: "sliceAdded.csv" | "sliceStateSet.csv",
) => String(written(fake)[name]).split("\r\n");

describe("facts export", () => {
  it("writes a CSV a kind, all 36, its columns id and author first, then its fields", async () => {
    // Arrange
    const fake = workspace({});

    // Act
    const done = await cli(fake, "facts", "export", "facts.zip");

    // Assert
    expect(done).toStrictEqual({ code: 0, printed: [`dalbo: exported no rows to ${ZIP}`] });
    const { "manifest.json": manifest, ...kinds } = written(fake);
    expect(kinds).toStrictEqual(
      Object.fromEntries(
        FACT_TYPES.map((type) => [`${type}.csv`, `${columnsOf(type).join(",")}\r\n`]),
      ),
    );
    expect(kinds["sliceAdded.csv"]).toBe(
      "id,author,repoId,atTime,sliceId,sliceName,parentSliceId\r\n",
    );
    expect(Object.keys(written(fake)).at(-1)).toBe("manifest.json");
    const files = await Promise.all(
      FACT_TYPES.map(async (type) => {
        const hash = await sha256Of(text(kinds[`${type}.csv`]));
        return {
          name: `${type}.csv`,
          rows: 0,
          sha256: hash,
        };
      }),
    );
    expect(JSON.parse(String(manifest))).toStrictEqual({
      format: 1,
      repo: { id: "0123456789ab", name: "dalbo-mono-repo" },
      version: fake.ctx.facts.known.at(-1),
      files,
    });
  });
});

/** How many rows of a kind two slices added and one owner set make. */
const countOf = (type: FactType<DalboFacts>) =>
  type === "sliceAdded" ? 2 : Number(type === "sliceOwnerSet");

describe("facts export's rows", () => {
  it("writes every row, in time order then by id, each with its author", async () => {
    // Arrange
    const fake = workspace({});
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked({}));
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked({}));
    await assignSlice(fake.ctx, IN_REPO, WRITE, {
      slice: id("slice-001"),
      agent: CLANKER,
      note: null,
    });

    // Act
    const done = await exportFacts(fake.ctx, IN_REPO, READ, path(ZIP));

    // Assert
    expect(done).toStrictEqual({
      success: true,
      data: {
        to: ZIP,
        rows: FACT_TYPES.map((type) => ({ type, count: countOf(type) })),
      },
    });
    const slices = linesOf(fake, "sliceAdded.csv");
    expect(slices.slice(1, 3).map((line) => line.split(",").slice(1, 5))).toStrictEqual([
      ["devalbo", "0123456789ab", "2026-12-05T23:00:00.000Z", "slice-001"],
      ["devalbo", "0123456789ab", "2026-12-05T23:00:01.000Z", "slice-002"],
    ]);
  });
});

/** A fact's id as the clanker's. */
const idOfIt = (fact: Parameters<typeof idOf>[0]) => idOf(fact, CLANKER);

/** Three changes of state at one time, listed out of their ids' order, the middle first, so both ways are met. */
const sameTime = () => {
  const byId = ["a", "b", "c"]
    .map((note) => stateSetFact({ note, atTime: "2026-12-06T00:00:00.000Z" }))
    .toSorted((a, b) => (idOfIt(a) < idOfIt(b) ? -1 : 1));
  return [...byId.slice(1, 2), ...byId.slice(0, 1), ...byId.slice(2)];
};

describe("facts export's order", () => {
  it("orders by time, not by the order a store lists, and by id within a millisecond", async () => {
    // Arrange
    const fake = workspace({});
    const later = sliceAddedFact({ sliceId: "slice-002", atTime: "2026-12-06T00:00:01.000Z" });
    for (const fact of [later, sliceAddedFact({}), ...sameTime()]) {
      seedBoth(fake.rows, fact, CLANKER);
    }

    // Act
    await exportFacts(fake.ctx, IN_REPO, READ, path(ZIP));

    // Assert
    expect(linesOf(fake, "sliceAdded.csv").map((line) => line.split(",")[4])).toStrictEqual([
      "sliceId",
      "slice-001",
      "slice-002",
      undefined,
    ]);
    const updates = linesOf(fake, "sliceStateSet.csv").slice(1, 4);
    const ids = updates.map((line) => String(line.split(",")[0]));
    // By the characters' codes, as `toSorted` with no compare orders them: "_" after the letters.
    expect(ids).toStrictEqual(ids.toSorted());
  });
});

const STORES: readonly ("sqlite" | "evolu" | "parity")[] = ["sqlite", "evolu", "parity"];

describe("facts export, refused or alike", () => {
  it("is refused, EXPORT_EXISTS, over a file there, writing nothing", async () => {
    // Arrange
    const fake = workspace({});
    fake.files.set(ZIP, "mine");

    // Act
    const done = await cli(fake, "facts", "export", "facts.zip");

    // Assert
    expect(done.code).toBe(2);
    expect(done.printed.join("\n")).toBe(
      `dalbo: EXPORT_EXISTS: ${ZIP} is there already\n  an export is written new, never over a file: name another`,
    );
    expect([fake.files.get(ZIP), fake.bytes.size]).toStrictEqual(["mine", 0]);
  });

  it("gives the same bytes from SQLite, Evolu and the pair, for the same facts", async () => {
    // Arrange
    const zips = [];

    // Act
    for (const store of STORES) {
      const fake = workspace({ store });
      for (const fact of [sliceAddedFact({}), stateSetFact({})]) {
        seedBoth(fake.rows, fact, CLANKER);
      }
      await exportFacts(fake.ctx, IN_REPO, READ, path(ZIP));
      zips.push(fake.bytes.get(ZIP));
    }

    // Assert
    expect(zips[0]?.length).toBeGreaterThan(0);
    expect(zips[1]).toStrictEqual(zips[0]);
    expect(zips[2]).toStrictEqual(zips[0]);
  });
});
