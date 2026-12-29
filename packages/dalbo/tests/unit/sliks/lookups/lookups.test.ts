import { type SlikNumber, slikNumberSchema } from "dalbo-facts";
import type { PageRow } from "dalbo-store-interface";
import { describe, expect, it } from "vitest";
import { inboxPageQuery, indexPageQuery, messagePageQuery, slikRowsOf } from "#src/pages/sliks.ts";
import { pagesTouchedBy } from "#src/pages/touched.ts";
import { newSliks, owed, receipts } from "#src/sliks/queries/sliks.ts";
import { atSecond, countedRows, idAt, manyRows, ONE, THREE, TWO, upTo } from "./manyRows.ts";
import { toldFrom } from "#tests/unit/sliks/queries/told.ts";

/** A message is looked up, never searched for (slice-061). */

const [FIRST, SECOND, THIRD] = [
  slikNumberSchema.parse(1),
  slikNumberSchema.parse(2),
  slikNumberSchema.parse(3),
];
const ROWS = manyRows(THIRD);

/** The row of a kind numbered `n`, as another row `later`, some of its fields changed. */
const again = (
  kind: Parameters<typeof idAt>[0],
  n: SlikNumber,
  later: SlikNumber,
  fields: PageRow,
): readonly PageRow[] =>
  ROWS.filter(({ id }) => id === idAt(kind, n)).map((row) => ({
    ...row,
    id: idAt(kind, later),
    atTime: atSecond(later),
    ...fields,
  }));

/** Everything asked of the messages, for each of three agents, each message and each row. */
const askedEverything = (last: SlikNumber) => {
  const all = manyRows(last);
  const { rows, gone } = countedRows(all);
  const told = toldFrom(null);
  for (const agent of [ONE, TWO, THREE]) {
    newSliks(rows, agent);
    owed(rows, agent);
    receipts(rows, agent, told);
    inboxPageQuery(rows, agent);
    indexPageQuery(rows, ONE, agent);
  }
  for (const n of upTo(last)) messagePageQuery(rows, ONE, n);
  pagesTouchedBy(all, () => rows);
  return gone();
};

describe("what's asked of one message (slice-061)", () => {
  it("goes through each list as often for a thousand messages as for ten", () => {
    // Arrange
    const [ten, thousand] = [slikNumberSchema.parse(10), slikNumberSchema.parse(1000)];

    // Act
    const [few, many] = [askedEverything(ten), askedEverything(thousand)];

    // Assert
    expect(few.sliks).toBeGreaterThan(0);
    expect(many).toStrictEqual(few);
  });

  it("goes through no list till it's asked, and only the ones it needs", () => {
    // Arrange
    const { rows, gone } = countedRows(ROWS);
    const before = gone();

    // Act
    rows.byId(idAt("sl", FIRST));
    rows.byId(idAt("sl", SECOND));

    // Assert
    expect(before).toStrictEqual({ sliks: 0, seen: 0, relations: 0, labels: 0 });
    expect(gone()).toStrictEqual({ sliks: 1, seen: 0, relations: 0, labels: 0 });
  });

  it("makes a message's page once", () => {
    // Arrange
    const rows = slikRowsOf(ROWS);

    // Act
    const page = messagePageQuery(rows, TWO, FIRST);

    // Assert
    expect(page).not.toBeNull();
    expect(messagePageQuery(rows, TWO, FIRST)).toBe(page);
  });
});

describe("where two rows share what they're looked up by (slice-061)", () => {
  it("has the first of two messages of one writer and number", () => {
    // Arrange
    const rows = slikRowsOf([...ROWS, ...again("sl", FIRST, slikNumberSchema.parse(9), {})]);

    // Act
    const found = rows.byNumber(TWO, FIRST);

    // Assert
    expect(rows.sliks).toHaveLength(4);
    expect(found?.id).toBe(idAt("sl", FIRST));
  });

  it("has the first of two messages of one id", () => {
    // Arrange
    const twice = again("sl", FIRST, slikNumberSchema.parse(9), { id: idAt("sl", FIRST) });

    // Act
    const rows = slikRowsOf([...ROWS, ...twice]);

    // Assert
    expect(rows.sliks).toHaveLength(4);
    expect(rows.byId(idAt("sl", FIRST))?.at).toBe(atSecond(FIRST));
  });

  it("has when an agent first saw a message, whoever saw it before", () => {
    // Arrange
    const [other, later] = [slikNumberSchema.parse(8), slikNumberSchema.parse(9)];
    const rows = slikRowsOf([
      ...again("se", FIRST, later, {}),
      ...again("se", FIRST, other, { seenByAgent: THREE, atTime: "2026-12-26T00:00:00.000Z" }),
      ...ROWS,
    ]);

    // Act
    const seen = rows.seenOf(idAt("sl", FIRST), ONE);

    // Assert
    expect(seen?.at).toBe(atSecond(FIRST));
    expect(rows.seenAllOf(idAt("sl", FIRST)).map(({ by }) => by)).toStrictEqual([THREE, ONE, ONE]);
  });
});

describe("what's kept by a message's id (slice-061)", () => {
  it("has its relations each way, by the right end, oldest first", () => {
    // Arrange
    const later = slikNumberSchema.parse(9);
    const rows = slikRowsOf([...again("re", THIRD, later, { relation: "supersedes" }), ...ROWS]);

    // Act
    const [from, to] = [rows.relatesTo(idAt("sl", THIRD)), rows.relatedBy(idAt("sl", SECOND))];

    // Assert
    expect(from.map(({ relation }) => relation)).toStrictEqual(["re", "supersedes"]);
    expect(to.map((each) => each.from)).toStrictEqual([idAt("sl", THIRD), idAt("sl", THIRD)]);
    expect(rows.relatedBy(idAt("sl", THIRD))).toStrictEqual([]);
  });

  it("has its labels, whoever's, oldest first, and none for one nothing is said of", () => {
    // Arrange
    const later = slikNumberSchema.parse(9);
    const rows = slikRowsOf([...again("la", FIRST, later, { author: THREE }), ...ROWS]);

    // Act
    const said = rows.labelsOf(idAt("sl", FIRST));

    // Assert
    expect(said.map(({ author }) => author)).toStrictEqual([TWO, THREE]);
    expect(rows.labelsOf(idAt("sl", later))).toStrictEqual([]);
  });

  it("takes no other agent's response for one's own", () => {
    // Arrange
    const said = again("la", FIRST, slikNumberSchema.parse(9), {
      author: THREE,
      label: "declined",
      labelledAtEntry: false,
    });

    // Act
    const page = messagePageQuery(slikRowsOf([...ROWS, ...said]), TWO, FIRST);

    // Assert
    expect(page?.agents.map(({ response }) => response)).toStrictEqual([null]);
  });
});
