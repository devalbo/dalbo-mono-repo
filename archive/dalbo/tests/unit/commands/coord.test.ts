import { describe, expect, it } from "vitest";
import { byId, newestFirst, plainly, signAndWrite } from "../../../src/commands/coord.ts";
import { failed } from "../../../src/commands/result.ts";
import { as, coordContext, dataOf, HERE } from "../../helpers/coord.ts";

const role = plainly(({ me, at }) => ({
  type: "role",
  agent: me,
  role: "reviewer",
  action: "grant",
  at,
}));

const refusing = () => Promise.resolve(failed("ID_NOT_FOUND", "no such"));

describe("signAndWrite", () => {
  it("writes the fact as the author, at the clock's time, and gives its id", async () => {
    const fake = coordContext({ clock: [Date.UTC(2026, 11, 3)] });
    const signed = dataOf(await signAndWrite(fake.ctx, HERE, as("clanker-1"), role));
    expect(signed.written).toBe(true);
    const rows = [...(fake.facts.stores.values().next().value?.values() ?? [])];
    expect(rows).toEqual([
      {
        author: "clanker-1",
        fact: {
          type: "role",
          agent: "clanker-1",
          role: "reviewer",
          action: "grant",
          at: "2026-12-03T00:00:00.000Z",
        },
      },
    ]);
    expect(dataOf(await signAndWrite(fake.ctx, HERE, as("clanker-1"), role))).toEqual({
      id: signed.id,
      written: false,
    });
  });

  it("refuses without an author, with a bad one, or with fields the schema refuses", async () => {
    const { ctx } = coordContext();
    expect(await signAndWrite(ctx, HERE, as(), role)).toMatchObject({
      error: { code: "AUTHOR_REQUIRED" },
    });
    expect(await signAndWrite(ctx, HERE, as("Not Me"), role)).toMatchObject({
      error: { code: "AUTHOR_INVALID" },
    });
    const bad = plainly(() => ({ type: "role", agent: "x" }));
    expect(await signAndWrite(ctx, HERE, as("a"), bad)).toMatchObject({
      error: { code: "FACT_INVALID" },
    });
    expect(await signAndWrite(ctx, "/nowhere", as("a"), role)).toMatchObject({
      error: { code: "ROOT_NOT_FOUND" },
    });
  });

  it("writes nothing when the maker says why it can't", async () => {
    const fake = coordContext();
    expect(await signAndWrite(fake.ctx, HERE, as("a"), refusing)).toMatchObject({
      error: { code: "ID_NOT_FOUND" },
    });
    expect([...fake.facts.stores.values()].every((rows) => rows.size === 0)).toBe(true);
  });
});

describe("byId", () => {
  const rows = [{ id: "abc1" }, { id: "abc2" }, { id: "abd" }, { id: "ab" }];

  it("finds a row by its whole id, or by the start of one", () => {
    expect(byId(rows, "ab", "row")).toEqual({ success: true, data: { id: "ab" } });
    expect(byId(rows, "abd", "row")).toEqual({ success: true, data: { id: "abd" } });
    expect(byId(rows, "abc1", "row")).toEqual({ success: true, data: { id: "abc1" } });
  });

  it("says when none, or more than one, starts so", () => {
    expect(byId(rows, "x", "row")).toMatchObject({ error: { code: "ID_NOT_FOUND" } });
    expect(byId(rows, "", "row")).toMatchObject({ error: { code: "ID_NOT_FOUND" } });
    expect(byId(rows, "abc", "row")).toMatchObject({
      error: { code: "ID_AMBIGUOUS", message: "2 rows have ids starting abc" },
    });
  });
});

describe("newestFirst", () => {
  it("orders by time, then by id", () => {
    const rows = [
      { at: "1", id: "a" },
      { at: "2", id: "a" },
      { at: "2", id: "b" },
    ];
    expect(rows.toSorted(newestFirst)).toEqual([
      { at: "2", id: "b" },
      { at: "2", id: "a" },
      { at: "1", id: "a" },
    ]);
  });
});
