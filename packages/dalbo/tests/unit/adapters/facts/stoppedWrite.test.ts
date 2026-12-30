import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import {
  commandNameSchema,
  dalboVersionSchema,
  factTypeNameSchema,
  pidSchema,
  timestampSchema,
} from "dalbo-facts";
import { idOf, sliceAddedFact, UNNAMED } from "dalbo-facts/shared-test";
import type { GoingNote } from "dalbo-store-interface";
import { describe, expect, it } from "vitest";
import { nodeContext } from "#src/adapters/node.ts";
import { factsGiven, factsOver, parityOver } from "#shared-test/index.ts";
import { judgedAt } from "#tests/helpers/storeFiles.ts";
import { freshFolder, JSON_CHOICE } from "./given.ts";

/** Real stores' writes noted in real files, and one that was stopped finished by the next (slice-062g, Design 1 and 3). */

const { author } = JSON_CHOICE;
const STOPPED = sliceAddedFact({ sliceName: "stopped" });
const NEXT = sliceAddedFact({ sliceName: "next" });
const VERSION = dalboVersionSchema.parse("6aed73c1394adde261e31c73e397e38067268b0b");
const AT = timestampSchema.parse("2026-12-29T16:19:00.123Z");
const HOLDER = {
  ...UNNAMED.me(),
  process: pidSchema.parse(4242),
  command: commandNameSchema.parse("slice add"),
  since: AT,
};

const facts = factsOver(
  factsGiven({
    naming: { ...UNNAMED, me: () => HOLDER },
    version: () => Promise.resolve(VERSION),
  }),
);

describe("a write's note, as a command makes it", () => {
  it("says which command, process and dalbo it was, and when, each by a name of its own", async () => {
    // Arrange
    const { begun } = facts.writeNotesIn(freshFolder());

    // Act
    const [one, other] = await Promise.all([begun(), begun()]);

    // Assert
    const { name, ...said } = one;
    expect(said).toStrictEqual({
      format: 1,
      command: "slice add",
      at: AT,
      process: 4242,
      dalbo: VERSION,
    });
    expect(name).toMatch(/^20261229t161900123-[0-9a-f]{8}$/u);
    expect(other.name).not.toBe(name);
  });

  it("is of this process, now, and of no known dalbo under a test's store", async () => {
    // Arrange
    const folder = freshFolder();
    const before = Date.now();
    const unknown = await factsGiven().version();
    const real = nodeContext({ HOME: folder, TEST_DALBO_STORE_DIR: folder });

    // Act
    const { at, process: pid, dalbo } = await real.facts.writeNotesIn(folder).begun();

    // Assert
    expect(Date.parse(at)).toBeGreaterThanOrEqual(before);
    expect({ pid, dalbo }).toStrictEqual({ pid: process.pid, dalbo: unknown });
  });
});

describe("a write that was stopped once one real store had it", () => {
  it("is in the other after the next command's write, its note gone", async () => {
    // Arrange
    const folder = freshFolder();
    const judged = await judgedAt(folder);
    const { notes, begun } = facts.writeNotesIn(folder);
    const about = await begun();
    const row = { type: factTypeNameSchema.parse("sliceAdded"), id: idOf(STOPPED, author), author };
    const going: GoingNote = {
      ...about,
      is: "going",
      by: author,
      rows: [row],
      into: ["evolu", "sqlite"],
    };
    await using evolu = await facts.openEvolu(judged, JSON_CHOICE);
    await notes.begin(going);
    await evolu.write([STOPPED]);

    // Act
    await using parity = await parityOver(facts).open(judged, { ...JSON_CHOICE, kind: "parity" });
    await parity.write([NEXT]);

    // Assert
    await using sqlite = await facts.openSqlite(judged, author);
    const listed = await sqlite.list("sliceAdded");
    expect(new Set(listed.map(({ sliceName }) => sliceName))).toStrictEqual(
      new Set<(typeof listed)[number]["sliceName"]>([STOPPED.sliceName, NEXT.sliceName]),
    );
    expect(readdirSync(join(folder, "unfinished"))).toStrictEqual([]);
  });

  it("is noted by no store that's opened alone", async () => {
    // Arrange
    const folder = freshFolder();
    const judged = await judgedAt(folder);
    await using alone = await facts.open(judged, { ...JSON_CHOICE, kind: "sqlite" });

    // Act
    await alone.write([NEXT]);

    // Assert
    expect(existsSync(join(folder, "unfinished"))).toBe(false);
  });
});
