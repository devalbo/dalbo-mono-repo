import { describe, expect, it } from "vitest";
import {
  type Agent,
  blobSchema,
  type FactId,
  type FieldKind,
  type OldRow,
  type Rewrite,
  fieldKindsOf,
  factIdSchema,
  FACTS,
  agentSchema,
} from "dalbo-facts";
import { migrationNameSchema } from "dalbo-store-interface";
import { NAMING, rewriteOld, RowNotRewritten } from "#src/facts/migrating/rewrite.ts";
import { rawRowOf } from "dalbo-facts/shared-test";

const VK7 = agentSchema.parse("cl-vk7");
const ALBO1 = agentSchema.parse("cl-albo1");
const OPS1 = agentSchema.parse("cl-ops1");

const BY = {
  runner: OPS1,
  migration: migrationNameSchema.parse("20261220162356_facts"),
  labelsBlob: blobSchema.parse("edd4f3a3233fe20730f729e954b3c0f47a926edc"),
};

/** An old id: 22 characters, its letter repeated. */
const idOf = (letter: "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H" | "I" | "0") =>
  factIdSchema.parse(letter.repeat(22));
const A = idOf("A");
const B = idOf("B");
const C = idOf("C");
const D = idOf("D");
const E = idOf("E");
const F = idOf("F");
const G = idOf("G");
const H = idOf("H");
const I = idOf("I");

const at = (minute: 0 | 1 | 2 | 3 | 4 | 5 | 6) => `2026-12-13T10:0${String(minute)}:00.000Z`;
const row = (
  type: OldRow["type"],
  id: FactId,
  author: Agent,
  fields: OldRow["fields"],
): OldRow => ({ type, id, author, fields });
const written = (number: 1 | 2 | 9, replaces: FactId | null, minute: Parameters<typeof at>[0]) =>
  rawRowOf("slikWritten", { slikNumber: number, replacesSlikId: replaces, atTime: at(minute) });

/** A message, then its replacement, to cl-albo1, seen, answered and accepted, and that remarked on. */
const ROWS: readonly OldRow[] = [
  row("slikWritten", A, VK7, written(1, null, 1)),
  row("slikWritten", B, VK7, written(2, A, 2)),
  row("slikAddressedTo", C, VK7, rawRowOf("slikAddressedTo", { slikId: B, atTime: at(2) })),
  row("slikSeen", D, ALBO1, rawRowOf("slikSeen", { slikId: B, atTime: at(3) })),
  row("slikWritten", E, ALBO1, { ...written(9, null, 4), writtenByAgent: "cl-albo1" }),
  row("slikAnswers", F, ALBO1, { atTime: at(4), slikId: E, answersSlikId: B }),
  row("rowLabelled", G, ALBO1, {
    ...rawRowOf("rowLabelled", {}),
    atTime: at(5),
    aboutKind: "slikWritten",
    aboutId: B,
    label: "accepted",
  }),
  row("rowLabelled", H, VK7, {
    ...rawRowOf("rowLabelled", {}),
    atTime: at(6),
    aboutKind: "rowLabelled",
    aboutId: G,
    label: "comment",
    labelledBecause: "thanks",
  }),
  row("sliceAdded", I, VK7, rawRowOf("sliceAdded", {})),
];

const NOTHING = { gone: [], written: [], ids: new Map(), madeOf: new Map() };
/** Ids in order, for two lists compared whatever order they came in. */
const sorted = (ids: readonly FactId[]) => ids.toSorted();

/** Whether a rewritten row is one of the rewrite's own labels. */
const isMigrated = ({ fact }: Rewrite["written"][number]) =>
  fact.type === "rowLabelled" && fact.label === "migrated";

/** Whether a row is as this dalbo writes it: of no kind that's gone, and with no field that is. */
const isCurrent = ({ type, fields }: OldRow) =>
  type !== "slikAnswers" && !Object.hasOwn(fields, "replacesSlikId");

/** Whether a field is a row's id, by its brand. */
const isRowsId = (field: FieldKind) =>
  field.type === "string" && ["SlikId", "RowId"].some((name) => name === field.brand);

/** What a rewritten row says: its kind, time, author, the ids it names and its relation. */
const saidOf = ({ fact, author }: Rewrite["written"][number]) => ({
  type: fact.type,
  atTime: fact.atTime,
  author,
  named: Object.fromEntries(
    Object.entries(fact).filter(([name]) => ["slikId", "toSlikId", "aboutId"].includes(name)),
  ),
  relation: fact.type === "slikRelatesTo" ? fact.relation : null,
});

/** The rows the rewrite writes from ROWS, in order, `newOf` giving each old id's new one. */
const expectedFrom = (newOf: (id: FactId) => FactId | undefined) => {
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
    // Act
    const { gone } = await rewriteOld(ROWS, BY);

    // Assert
    expect(sorted(gone)).toStrictEqual([A, B, C, D, E, F, G, H]);
  });

  it("writes each anew, its author and time kept, every reference the new id", async () => {
    // Act
    const { written: rows, ids } = await rewriteOld(ROWS, BY);

    // Assert
    const facts = rows.filter((one) => !isMigrated(one));
    expect(facts.map((one) => saidOf(one))).toStrictEqual(expectedFrom((id) => ids.get(id)));
    expect(facts.filter(({ fact }) => Object.hasOwn(fact, "replacesSlikId"))).toStrictEqual([]);
    expect(new Set(ids.values()).size).toBe(8);
  });
});

describe('the rewrite\'s labels (slice-012c, R8: devalbo, "A `migrated` label")', () => {
  it("labels each row written migrated, by the runner, at the row's time, naming the old row and the migration", async () => {
    // Act
    const { written: rows } = await rewriteOld(ROWS, BY);

    // Assert
    const labels = rows.filter((one) => isMigrated(one));
    const others = rows.filter((one) => !isMigrated(one));
    expect(labels).toHaveLength(others.length);
    expect(labels).toMatchObject(
      others.map(({ id, fact: { type, atTime } }) => ({
        author: OPS1,
        fact: {
          type: "rowLabelled",
          aboutId: id,
          aboutKind: type,
          atTime,
          labelsBlob: BY.labelsBlob,
          labelledAtEntry: true,
        },
      })),
    );
    const because = [
      `slikWritten ${A}, rewritten by 20261220162356_facts`,
      `slikWritten ${B}, rewritten by 20261220162356_facts`,
      `slikWritten ${E}, rewritten by 20261220162356_facts`,
      `slikWritten ${B}, rewritten by 20261220162356_facts`,
      `slikAnswers ${F}, rewritten by 20261220162356_facts`,
      `slikAddressedTo ${C}, rewritten by 20261220162356_facts`,
      `slikSeen ${D}, rewritten by 20261220162356_facts`,
      `rowLabelled ${G}, rewritten by 20261220162356_facts`,
      `rowLabelled ${H}, rewritten by 20261220162356_facts`,
    ];
    expect(labels).toMatchObject(because.map((labelledBecause) => ({ fact: { labelledBecause } })));
  });
});

describe("the rewrite's ids, and what it leaves (slice-012c, R8; round 7's 21 and 22)", () => {
  it("rewrites a row timed before the row it names, as when two agents' clocks differ", async () => {
    // Arrange
    const early = row("rowLabelled", idOf("0"), VK7, {
      ...rawRowOf("rowLabelled", {}),
      atTime: at(0),
      aboutKind: "rowLabelled",
      aboutId: H,
      label: "nit",
    });

    // Act
    const { gone, ids } = await rewriteOld([...ROWS, early], BY);

    // Assert
    expect(gone).toContain(early.id);
    expect(ids.get(early.id)).toBeDefined();
  });

  it("gives the same ids each run, so a trio migrated store by store holds the same rows", async () => {
    // Act
    const first = await rewriteOld(ROWS, BY);
    const again = await rewriteOld(ROWS.toReversed(), BY);

    // Assert
    expect(sorted(again.written.map(({ id }) => id))).toStrictEqual(
      sorted(first.written.map(({ id }) => id)),
    );
  });

  it("does nothing to a store with no old row, and refuses a row of no kind any dalbo had", async () => {
    // Arrange
    const current = ROWS.filter((one) => isCurrent(one));

    // Act, Assert
    const nothing = await rewriteOld(current, BY);
    expect(nothing).toStrictEqual(NOTHING);

    // Arrange
    const odd = row("slikDreamt", A, VK7, {});

    // Act, Assert
    await expect(rewriteOld([...ROWS, odd], BY)).rejects.toBeInstanceOf(RowNotRewritten);
    await expect(rewriteOld([odd], BY)).rejects.toThrow(
      `slikDreamt ${A} is of no kind any dalbo had`,
    );
  });
});

describe("the fields that name a row (slice-012c, round 7's 21)", () => {
  it("rewrites a highlight of a message, its null about kept null", async () => {
    // Arrange
    const highlight = row("slikHighlighted", C, VK7, rawRowOf("slikHighlighted", { slikId: A }));

    // Act
    const { written: rows, ids } = await rewriteOld([...ROWS.slice(0, 1), highlight], BY);

    // Assert
    expect(
      rows.map(({ fact }) => fact).find(({ type }) => type === "slikHighlighted"),
    ).toMatchObject({
      slikId: ids.get(A),
      aboutKind: null,
      aboutId: null,
    });
  });

  it("names a row by the same fields in every kind: each a SlikId or a RowId wherever it's a field", () => {
    // Assert
    expect([...NAMING].toSorted()).toStrictEqual([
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
    const fields = Object.values(FACTS).flatMap((schema) => [...fieldKindsOf(schema)]);
    const naming = fields.filter(([name]) => NAMING.has(name));
    expect(naming.filter(([, field]) => !isRowsId(field))).toStrictEqual([]);
  });
});
