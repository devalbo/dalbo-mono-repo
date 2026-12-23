import { describe, expect, it } from "vitest";
import { blobSchema } from "../../../../src/facts/kinds/brands.ts";
import { migrationNameSchema } from "../../../../src/facts/layout/config.ts";
import { NAMING, rewriteOld, RowOfNoKind } from "../../../../src/facts/migrating/rewrite.ts";
import { type OldRow, type Rewrite } from "../../../../src/facts/basics/oldRows.ts";
import { fieldKindsOf } from "../../../../src/facts/fieldKinds.ts";
import { factIdSchema, FACTS } from "../../../../src/facts/schema.ts";
import { agentSchema } from "../../../../src/facts/sliceSchema.ts";
import { rawRowOf } from "../../../helpers/kindRows.ts";

const [VK7, ALBO1, OPS1] = ["cl-vk7", "cl-albo1", "cl-ops1"].map((raw) => agentSchema.parse(raw));
if (VK7 === undefined || ALBO1 === undefined || OPS1 === undefined) throw new Error("three agents");

const BY = {
  runner: OPS1,
  migration: migrationNameSchema.parse("20261220162356_facts"),
  labelsBlob: blobSchema.parse("edd4f3a3233fe20730f729e954b3c0f47a926edc"),
};

/** An old id: 22 characters, its letter repeated. */
const idOf = (letter: string) => factIdSchema.parse(letter.repeat(22));
const LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H", "I"];
const [A, B, C, D, E, F, G, H, I] = LETTERS.map((letter) => idOf(letter));
if ([A, B, C, D, E, F, G, H, I].includes(undefined)) throw new Error("nine ids");

const at = (minute: number) => `2026-12-13T10:${String(minute).padStart(2, "0")}:00.000Z`;
const row = (
  type: string,
  id: ReturnType<typeof idOf> | undefined,
  author: typeof VK7,
  fields: Record<string, unknown>,
): OldRow => ({ type, id: factIdSchema.parse(id), author, fields });
const written = (number: number, replaces: string | undefined | null, minute: number) =>
  rawRowOf("slikWritten", {
    slikNumber: number,
    replacesSlikId: replaces ?? null,
    atTime: at(minute),
  });

/** A message, then its replacement, to cl-albo1, seen, answered and accepted, and that remarked on. */
const ROWS: readonly OldRow[] = [
  row("slikWritten", A, VK7, written(1, null, 1)),
  row("slikWritten", B, VK7, written(2, A, 2)),
  row("slikAddressedTo", C, VK7, rawRowOf("slikAddressedTo", { slikId: B, atTime: at(2) })),
  row("slikSeen", D, ALBO1, rawRowOf("slikSeen", { slikId: B, atTime: at(3) })),
  row("slikWritten", E, ALBO1, { ...written(9, null, 4), writtenByAgent: "cl-albo1" }),
  row("slikAnswers", F, ALBO1, { atTime: at(4), slikId: E, answersSlikId: B }),
  row("rowLabelled", G, ALBO1, {
    ...rawRowOf("rowLabelled"),
    atTime: at(5),
    aboutKind: "slikWritten",
    aboutId: B,
    label: "accepted",
  }),
  row("rowLabelled", H, VK7, {
    ...rawRowOf("rowLabelled"),
    atTime: at(6),
    aboutKind: "rowLabelled",
    aboutId: G,
    label: "comment",
    labelledBecause: "thanks",
  }),
  row("sliceAdded", I, VK7, rawRowOf("sliceAdded")),
];

/** Ids in order, for two lists compared whatever order they came in. */
const sorted = (ids: readonly string[]): readonly string[] =>
  ids.toSorted((x, y) => (x < y ? -1 : 1));

const isMigrated = (fact: object): boolean => "label" in fact && fact.label === "migrated";

/** What a rewritten row says: its kind, time, author, the ids it names and its relation. */
const saidOf = ({ fact, author }: Rewrite["written"][number]) => ({
  type: fact.type,
  atTime: fact.atTime,
  author,
  named: Object.fromEntries(
    Object.entries(fact).filter(([name]) => ["slikId", "toSlikId", "aboutId"].includes(name)),
  ),
  relation: "relation" in fact ? fact.relation : null,
});

/** The rows the rewrite writes from ROWS, in order, `newOf` giving each old id's new one. */
const expectedFrom = (newOf: (id: string | undefined) => unknown) => {
  const plain = { named: {}, relation: null };
  return [
    { type: "slikWritten", atTime: at(1), author: VK7, ...plain },
    { type: "slikWritten", atTime: at(2), author: VK7, ...plain },
    { type: "slikWritten", atTime: at(4), author: ALBO1, ...plain },
    {
      type: "slikRelatesTo",
      atTime: at(2),
      author: VK7,
      named: { slikId: newOf(B), toSlikId: newOf(A) },
      relation: "supersedes",
    },
    {
      type: "slikRelatesTo",
      atTime: at(4),
      author: ALBO1,
      named: { slikId: newOf(E), toSlikId: newOf(B) },
      relation: "re",
    },
    {
      type: "slikAddressedTo",
      atTime: at(2),
      author: VK7,
      named: { slikId: newOf(B) },
      relation: null,
    },
    { type: "slikSeen", atTime: at(3), author: ALBO1, named: { slikId: newOf(B) }, relation: null },
    {
      type: "rowLabelled",
      atTime: at(5),
      author: ALBO1,
      named: { aboutId: newOf(B) },
      relation: null,
    },
    {
      type: "rowLabelled",
      atTime: at(6),
      author: VK7,
      named: { aboutId: newOf(G) },
      relation: null,
    },
  ];
};

describe("old rows rewritten into this dalbo's schema (slice-012c, R8)", () => {
  it("takes every old row away, and the sliceAdded naming none of them stays", async () => {
    const { gone } = await rewriteOld(ROWS, BY);
    expect(sorted(gone)).toEqual(
      sorted([A, B, C, D, E, F, G, H].map((id) => factIdSchema.parse(id))),
    );
  });

  it("writes each anew, its author and time kept, every reference the new id", async () => {
    const { written: rows, ids } = await rewriteOld(ROWS, BY);
    const facts = rows.filter(({ fact }) => !isMigrated(fact));
    expect(facts.map((one) => saidOf(one))).toEqual(
      expectedFrom((id) => ids.get(factIdSchema.parse(id))),
    );
    expect(facts.every(({ fact }) => !("replacesSlikId" in fact))).toBe(true);
    expect(new Set(ids.values()).size).toBe(8);
  });
});

describe('the rewrite\'s labels (slice-012c, R8: devalbo, "A `migrated` label")', () => {
  it("labels each row written migrated, by the runner, at the row's time, naming the old row and the migration", async () => {
    const { written: rows } = await rewriteOld(ROWS, BY);
    const labels = rows.filter(({ fact }) => "label" in fact && fact.label === "migrated");
    const others = rows.filter((one) => !labels.includes(one));
    expect(labels).toHaveLength(others.length);
    for (const [at_, label] of labels.entries()) {
      const about = others[at_];
      expect(label.author).toBe(OPS1);
      expect(label.fact).toMatchObject({
        type: "rowLabelled",
        aboutId: about?.id,
        aboutKind: about?.fact.type,
        atTime: about?.fact.atTime,
        labelsBlob: BY.labelsBlob,
        labelledAtEntry: true,
      });
    }
    expect(
      labels.map(({ fact }) => ("labelledBecause" in fact ? fact.labelledBecause : null)),
    ).toEqual([
      `slikWritten ${A}, rewritten by 20261220162356_facts`,
      `slikWritten ${B}, rewritten by 20261220162356_facts`,
      `slikWritten ${E}, rewritten by 20261220162356_facts`,
      `slikWritten ${B}, rewritten by 20261220162356_facts`,
      `slikAnswers ${F}, rewritten by 20261220162356_facts`,
      `slikAddressedTo ${C}, rewritten by 20261220162356_facts`,
      `slikSeen ${D}, rewritten by 20261220162356_facts`,
      `rowLabelled ${G}, rewritten by 20261220162356_facts`,
      `rowLabelled ${H}, rewritten by 20261220162356_facts`,
    ]);
  });
});

describe("the rewrite's ids, and what it leaves (slice-012c, R8; round 7's 21 and 22)", () => {
  it("rewrites a row timed before the row it names, as when two agents' clocks differ", async () => {
    const early = row("rowLabelled", factIdSchema.parse("0".repeat(22)), VK7, {
      ...rawRowOf("rowLabelled"),
      atTime: at(0),
      aboutKind: "rowLabelled",
      aboutId: H,
      label: "nit",
    });
    const { gone, ids } = await rewriteOld([...ROWS, early], BY);
    expect(gone).toContain(early.id);
    expect(ids.get(early.id)).toBeDefined();
  });

  it("gives the same ids each run, so a trio migrated store by store holds the same rows", async () => {
    const first = await rewriteOld(ROWS, BY);
    const again = await rewriteOld(ROWS.toReversed(), BY);
    expect(sorted(again.written.map(({ id }) => id))).toEqual(
      sorted(first.written.map(({ id }) => id)),
    );
  });

  it("does nothing to a store with no old row, and refuses a row of no kind any dalbo had", async () => {
    const current = ROWS.filter(
      ({ type, fields }) => type !== "slikAnswers" && !("replacesSlikId" in fields),
    );
    expect(await rewriteOld(current, BY)).toEqual({ gone: [], written: [], ids: new Map() });
    const odd = row("slikDreamt", A, VK7, {});
    await expect(rewriteOld([...ROWS, odd], BY)).rejects.toBeInstanceOf(RowOfNoKind);
    await expect(rewriteOld([odd], BY)).rejects.toThrow(
      `slikDreamt ${String(A)} is of no kind any dalbo had`,
    );
  });
});

describe("the fields that name a row (slice-012c, round 7's 21)", () => {
  it("rewrites a highlight of a message, its null about kept null", async () => {
    const highlight = row("slikHighlighted", C, VK7, rawRowOf("slikHighlighted", { slikId: A }));
    const { written: rows, ids } = await rewriteOld(
      [ROWS[0], highlight].filter((one) => one !== undefined),
      BY,
    );
    expect(
      rows.map(({ fact }) => fact).find(({ type }) => type === "slikHighlighted"),
    ).toMatchObject({
      slikId: ids.get(factIdSchema.parse(A)),
      aboutKind: null,
      aboutId: null,
    });
  });

  it("names a row by the same fields in every kind: each a SlikId or a RowId wherever it's a field", () => {
    expect([...NAMING].toSorted((x, y) => (x < y ? -1 : 1))).toEqual([
      "aboutId",
      "answeringSlikId",
      "blockedById",
      "blockedId",
      "duplicatesId",
      "fromSlikId",
      "promptedBySlikId",
      "saidInSlikId",
      "slikId",
      "toSlikId",
    ]);
    for (const schema of Object.values(FACTS)) {
      for (const [name, field] of fieldKindsOf(schema)) {
        if (!NAMING.has(name)) continue;
        expect(field.type === "string" ? field.brand : field.type, name).toMatch(
          /^(SlikId|RowId)$/u,
        );
      }
    }
  });
});
