import { describe, expect, it } from "vitest";
import {
  fileTextSchema,
  KINDS,
  type Kinds,
  type sliceIdSchema,
  type timestampSchema,
} from "dalbo-facts";
import { lineOf, logOf, placedSchema, readLog } from "#src/logs.ts";
import { emptyRawOf, fullRawOf, rowOf } from "dalbo-facts/shared-test";
import type { z } from "zod";

const ID = "MtHWG-7GbtnFuy2RgEN2Fw";
const KIND_NAMES = Object.keys(KINDS).filter((name): name is keyof Kinds =>
  Object.hasOwn(KINDS, name),
);
const text = (words: z.input<typeof fileTextSchema>) => fileTextSchema.parse(words);

/** `kind`'s row as a line holds it: its type, id and author with its fields, `fields` over them. */
const linedWith = (kind: keyof Kinds, fields: Parameters<typeof rowOf>[1]) => ({
  type: kind,
  id: ID,
  author: "cl-vk7",
  ...rowOf(kind, fields),
});

const lined = (kind: keyof Kinds) => linedWith(kind, {});

/** Where each kind's row of kindRows.ts goes (Design 2, amended): its slice, or its day. */
const expectedLog = (kind: keyof Kinds) => {
  if (Object.keys(rowOf(kind, {})).includes("sliceId"))
    return "slices/slice-003a2a/slice.log.jsonl";
  if (kind === "agentAdded") return "agents/agents.log.jsonl";
  if (kind.startsWith("run")) return "runs/2026-12-14.log.jsonl";
  if (kind.startsWith("candidate")) return "candidates/2026-12-14.log.jsonl";
  return "days/2026-12-14.log.jsonl";
};

/** The log of a slice's row, of `sliceId`. */
const sliceLog = (sliceId: z.input<typeof sliceIdSchema>) =>
  logOf(placedSchema.parse(linedWith("sliceAdded", { sliceId })));

/** The log of a row with no slice, at `atTime`. */
const dayLog = (atTime: z.input<typeof timestampSchema>) =>
  logOf(placedSchema.parse(linedWith("repoNamed", { atTime })));

describe("logOf, the log a row goes in (Design 2)", () => {
  it.each(KIND_NAMES)("puts a %s by its slice, or its day", (kind) => {
    // Act, Assert
    expect(logOf(placedSchema.parse(lined(kind)))).toBe(expectedLog(kind));
  });

  it("puts every kind somewhere, and nothing in decisions.log.jsonl (Design 2, amended)", () => {
    // Act
    const logs = new Set(KIND_NAMES.map((kind) => logOf(placedSchema.parse(lined(kind)))));

    // Assert
    expect([...logs].toSorted()).toStrictEqual([
      "agents/agents.log.jsonl",
      "candidates/2026-12-14.log.jsonl",
      "days/2026-12-14.log.jsonl",
      "runs/2026-12-14.log.jsonl",
      "slices/slice-003a2a/slice.log.jsonl",
    ]);
  });

  it("puts a purpose subslice's rows in its parent's folder, and a slice under one in its own", () => {
    // Act, Assert
    expect(sliceLog("slice-003a3.implementation")).toBe("slices/slice-003a3/slice.log.jsonl");
    expect(sliceLog("slice-003a3.verification.a")).toBe(
      "slices/slice-003a3.verification.a/slice.log.jsonl",
    );
    expect(sliceLog("slice-003a3a")).toBe("slices/slice-003a3a/slice.log.jsonl");
  });

  it("reads the day from the row's own time, UTC, a minute either side of midnight", () => {
    // Act, Assert
    expect(dayLog("2026-12-14T23:59:59.999Z")).toBe("days/2026-12-14.log.jsonl");
    expect(dayLog("2026-12-15T00:00:00.000Z")).toBe("days/2026-12-15.log.jsonl");
  });
});

describe("lineOf, a row's line, read back (Design 2)", () => {
  it.each(KIND_NAMES)("reads a %s back the same, full and empty, under the same id", (kind) => {
    // Act, Assert
    for (const raw of [fullRawOf(kind), emptyRawOf(kind)]) {
      const row = { type: kind, id: ID, author: "cl-vk7", ...KINDS[kind].parse(raw) };
      const read = readLog(lineOf(row));
      expect(read).toStrictEqual({
        rows: [{ line: 1, row }],
        length: lineOf(row).length,
        torn: null,
        bad: null,
      });
    }
  });

  it("writes its keys in RFC 8785's order, one line, ended", () => {
    // Act
    const line = lineOf({ type: "repoNamed", id: ID, author: null, b: "é\n", a: 1 });

    // Assert
    expect(line).toBe(`{"a":1,"author":null,"b":"é\\n","id":"${ID}","type":"repoNamed"}\n`);
  });
});

describe("readLog, a log's text (Design 3)", () => {
  it("reads an empty log as nothing, whole", () => {
    // Act, Assert
    expect(readLog(text(""))).toStrictEqual({ rows: [], length: 0, torn: null, bad: null });
  });

  it("cuts a torn last line, counting its bytes, and keeps the rest", () => {
    // Act
    const read = readLog(text('{"a":1}\n{"b":"é'));

    // Assert
    expect(read.rows).toStrictEqual([{ line: 1, row: { a: 1 } }]);
    expect(read.torn).toStrictEqual({ keep: 8, dropped: 8 });
    expect(read).toHaveLength(8);

    // Act, Assert
    expect(readLog(text('{"b":"é')).torn).toStrictEqual({ keep: 0, dropped: 8 });
  });

  it("names a whole line that isn't JSON by its number, never dropping it", () => {
    // Act
    const read = readLog(text('{"a":1}\n<<<<<<< HEAD\n{"b":2}\n'));

    // Assert
    expect(read.rows).toStrictEqual([{ line: 1, row: { a: 1 } }]);
    expect(read.bad?.line).toBe(2);
    expect(read.bad?.why).toMatch(/^not JSON: SyntaxError: /u);
  });
});
