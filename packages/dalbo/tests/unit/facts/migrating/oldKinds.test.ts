import { describe, expect, it } from "vitest";
import {
  blobSchema,
  fieldNameSchema,
  type OldRow,
  type Rewrite,
  factIdSchema,
  agentSchema,
} from "dalbo-facts";
import { migrationNameSchema } from "dalbo-store-interface";
import { OLD_WRITTEN, KIND_NAMING, rewriteOld, rowWhy } from "#src/facts/migrating/rewrite.ts";
import { rawRowOf } from "dalbo-facts/shared-test";

/**
 * A row naming the kind an older dalbo had, `slikAnswers`, rewritten to name it as it is now; and
 * the one check every store's rewrite makes of a row it reads (slice-012c, R8).
 */

const VK7 = agentSchema.parse("cl-vk7");
const BY = {
  runner: VK7,
  migration: migrationNameSchema.parse("20261220162356_facts"),
  labelsBlob: blobSchema.parse("edd4f3a3233fe20730f729e954b3c0f47a926edc"),
};
const idOf = (letter: "A" | "B" | "C" | "D" | "E") => factIdSchema.parse(letter.repeat(22));
const at = (minute: 1 | 2 | 3) => `2026-12-13T10:0${String(minute)}:00.000Z`;
const row = (
  type: OldRow["type"],
  letter: Parameters<typeof idOf>[0],
  fields: OldRow["fields"],
): OldRow => ({
  type,
  id: idOf(letter),
  author: VK7,
  fields,
});

const MESSAGE = row("slikWritten", "A", rawRowOf("slikWritten", { replacesSlikId: null }));
const OTHER = row(
  "slikWritten",
  "B",
  rawRowOf("slikWritten", { slikNumber: 2, replacesSlikId: null }),
);
const ANSWER = row("slikAnswers", "C", {
  atTime: at(2),
  slikId: idOf("B"),
  answersSlikId: idOf("A"),
});
const ON_ANSWER = row("rowLabelled", "D", {
  ...rawRowOf("rowLabelled", {}),
  atTime: at(3),
  aboutKind: "slikAnswers",
  aboutId: idOf("C"),
  label: "nit",
});

/** Each row labelled a nit, as its fact. */
const nitsIn = (written: Rewrite["written"]) =>
  written
    .map(({ fact }) => fact)
    .filter((fact) => fact.type === "rowLabelled" && fact.label === "nit");

describe("a row naming the kind an older dalbo had (slice-012c, R8)", () => {
  it("names a kind by three fields, each an enum of the kinds", () => {
    // Arrange
    const names = ["aboutKind", "blockedByKind", "blockedKind"];

    // Assert
    expect(KIND_NAMING).toStrictEqual(new Set(names.map((name) => fieldNameSchema.parse(name))));
  });

  it("rewrites a label on an answer to name the relation made from it, by kind and id", async () => {
    // Act
    const { written, ids } = await rewriteOld([MESSAGE, OTHER, ANSWER, ON_ANSWER], BY);

    // Assert
    expect(nitsIn(written)).toMatchObject([
      { aboutKind: "slikRelatesTo", aboutId: ids.get(idOf("C")) },
    ]);
    expect(ids.has(idOf("D"))).toBe(true);
  });
});

describe("a row the rewrite can't write (slice-012c, R8)", () => {
  it("refuses a row with no author it would rewrite, as no store keeps one", async () => {
    // Arrange
    const orphan = { ...ON_ANSWER, author: null };

    // Act, Assert
    await expect(rewriteOld([MESSAGE, OTHER, ANSWER, orphan], BY)).rejects.toThrow(
      `rowLabelled ${idOf("D")} has no author, so can't be rewritten`,
    );
  });
});

describe("rowWhy, the one check of a row a store holds (slice-012c, R8)", () => {
  it("reads an old row as its older kind had it, and a row naming the old kind as it is now", () => {
    // Act, Assert
    expect([MESSAGE, ANSWER, ON_ANSWER].map((one) => rowWhy(one))).toStrictEqual([
      null,
      null,
      null,
    ]);
  });

  it("says why a row can't be read: no kind, or not as its kind has it", () => {
    // Act, Assert
    expect(rowWhy(row("slikAsked", "E", {}))).toBe("slikAsked isn't a kind this dalbo knows");
    expect(rowWhy(row("slikAnswers", "E", { atTime: at(1) }))).toMatch(
      /^not a valid slikAnswers as an older dalbo wrote it/u,
    );
    expect(
      rowWhy(row("rowLabelled", "E", { ...ON_ANSWER.fields, aboutKind: "slikAsked" })),
    ).toMatch(/^not a valid rowLabelled: /u);
  });
});

describe("an older dalbo's slikWritten, its columns in that dalbo's order (cl-vk7's review, IMPORT-R8)", () => {
  it("has main's fields at 29b82963 in main's order, so an export main wrote is read", () => {
    // Assert
    expect(Object.keys(OLD_WRITTEN.shape)).toStrictEqual([
      "repoId",
      "atTime",
      "writtenByAgent",
      "slikNumber",
      "replacesSlikId",
      "slikText",
    ]);
  });
});
