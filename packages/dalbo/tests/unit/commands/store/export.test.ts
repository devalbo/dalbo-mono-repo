import { describe, expect, it } from "vitest";
import { assignSlice, defineSlice } from "../../../../src/commands/sliceAdd.ts";
import { FACT_TYPES } from "../../../../src/commands/factsCopy.ts";
import { columnsOf, exportFacts } from "../../../../src/commands/store/export.ts";
import { sha256Of } from "../../../../src/facts/export/manifest.ts";
import { filesOf } from "../../../../src/facts/export/zip.ts";
import { idOf } from "../../../helpers/idOf.ts";
import { cli } from "../../../helpers/cli.ts";
import { path, seedBoth } from "../../../helpers/fakeContext.ts";
import {
  asked,
  CLANKER,
  id,
  IN_REPO,
  READ,
  WRITE,
  workspace,
} from "../../../helpers/sliceCommands.ts";
import { sliceAddedFact, stateSetFact } from "../../../helpers/sliceFacts.ts";

const ZIP = "/repo/packages/p/facts.zip";
const text = (words: string | undefined) => new TextEncoder().encode(words);

/** The zip written, each file's name to its text. */
const written = (fake: ReturnType<typeof workspace>, at = ZIP): Record<string, string> => {
  const zip = fake.bytes.get(at);
  const read = zip === undefined ? null : filesOf(zip);
  return read?.is === "read"
    ? Object.fromEntries(
        read.files.map(({ name, bytes }) => [name, new TextDecoder().decode(bytes)]),
      )
    : {};
};

describe("facts export", () => {
  it("writes a CSV a kind, all 36, its columns id and author first, then its fields", async () => {
    const fake = workspace();
    const done = await cli(fake, "facts", "export", "facts.zip");
    expect(done).toEqual({ code: 0, printed: [`dalbo: exported no rows to ${ZIP}`] });
    const { "manifest.json": manifest, ...kinds } = written(fake);
    expect(kinds).toEqual(
      Object.fromEntries(
        FACT_TYPES.map((type) => [`${type}.csv`, `${columnsOf(type).join(",")}\r\n`]),
      ),
    );
    expect(kinds["sliceAdded.csv"]).toBe(
      "id,author,repoId,atTime,sliceId,sliceName,parentSliceId\r\n",
    );
    expect(Object.keys(written(fake)).at(-1)).toBe("manifest.json");
    expect(JSON.parse(manifest ?? "")).toEqual({
      format: 1,
      repo: { id: "0123456789ab", name: "dalbo-mono-repo" },
      version: fake.ctx.facts.known.at(-1),
      files: await Promise.all(
        FACT_TYPES.map(async (type) => ({
          name: `${type}.csv`,
          rows: 0,
          sha256: await sha256Of(text(kinds[`${type}.csv`])),
        })),
      ),
    });
  });
});

describe("facts export's rows", () => {
  it("writes every row, in time order then by id, each with its author", async () => {
    const fake = workspace();
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
    await defineSlice(fake.ctx, IN_REPO, WRITE, asked());
    await assignSlice(fake.ctx, IN_REPO, WRITE, {
      slice: id("slice-001"),
      agent: CLANKER,
      note: null,
    });
    const done = await exportFacts(fake.ctx, IN_REPO, READ, path(ZIP));
    expect(done).toEqual({
      success: true,
      data: {
        to: ZIP,
        rows: FACT_TYPES.map((type) => ({
          type,
          count: type === "sliceAdded" ? 2 : Number(type === "sliceOwnerSet"),
        })),
      },
    });
    const slices = (written(fake)["sliceAdded.csv"] ?? "").split("\r\n");
    expect(slices.slice(1, 3).map((line) => line.split(",").slice(1, 5))).toEqual([
      ["devalbo", "0123456789ab", "2026-12-05T23:00:00.000Z", "slice-001"],
      ["devalbo", "0123456789ab", "2026-12-05T23:00:01.000Z", "slice-002"],
    ]);
  });
});

/** A fact's id as the clanker's. */
const idOfIt = (fact: object) => idOf(fact, CLANKER);

describe("facts export's order", () => {
  it("orders by time, not by the order a store lists, and by id within a millisecond", async () => {
    const fake = workspace();
    const later = sliceAddedFact({ sliceId: "slice-002", atTime: "2026-12-06T00:00:01.000Z" });
    const sameA = stateSetFact({ note: "a", atTime: "2026-12-06T00:00:00.000Z" });
    const sameB = stateSetFact({ note: "b", atTime: "2026-12-06T00:00:00.000Z" });
    const sameC = stateSetFact({ note: "c", atTime: "2026-12-06T00:00:00.000Z" });
    // The three of one time listed out of their ids' order, the middle first, so both ways are met.
    const byId = [sameA, sameB, sameC].toSorted((a, b) => (idOfIt(a) < idOfIt(b) ? -1 : 1));
    const listed = [...byId.slice(1, 2), ...byId.slice(0, 1), ...byId.slice(2)];
    for (const fact of [later, sliceAddedFact(), ...listed]) {
      seedBoth(fake.rows, fact, CLANKER);
    }
    await exportFacts(fake.ctx, IN_REPO, READ, path(ZIP));
    const lines = written(fake);
    expect((lines["sliceAdded.csv"] ?? "").split("\r\n").map((line) => line.split(",")[4])).toEqual(
      ["sliceId", "slice-001", "slice-002", undefined],
    );
    const updates = (lines["sliceStateSet.csv"] ?? "").split("\r\n").slice(1, 4);
    const ids = updates.map((line) => line.split(",")[0] ?? "");
    // By the characters' codes, as `toSorted` with no compare orders them: "_" after the letters.
    expect(ids).toEqual(ids.toSorted());
  });
});

describe("facts export, refused or alike", () => {
  it("is refused, EXPORT_EXISTS, over a file there, writing nothing", async () => {
    const fake = workspace();
    fake.files.set(ZIP, "mine");
    const done = await cli(fake, "facts", "export", "facts.zip");
    expect(done.code).toBe(2);
    expect(done.printed.join("\n")).toBe(
      `dalbo: EXPORT_EXISTS: ${ZIP} is there already\n  an export is written new, never over a file: name another`,
    );
    expect([fake.files.get(ZIP), fake.bytes.size]).toEqual(["mine", 0]);
  });

  it("gives the same bytes from SQLite, Evolu and the pair, for the same facts", async () => {
    const zips = [];
    for (const store of ["sqlite", "evolu", "parity"] as const) {
      const fake = workspace({ store });
      for (const fact of [sliceAddedFact(), stateSetFact()]) {
        seedBoth(fake.rows, fact, CLANKER);
      }
      await exportFacts(fake.ctx, IN_REPO, READ, path(ZIP));
      zips.push(fake.bytes.get(ZIP));
    }
    expect(zips[0]?.length).toBeGreaterThan(0);
    expect(zips[1]).toEqual(zips[0]);
    expect(zips[2]).toEqual(zips[0]);
  });
});
