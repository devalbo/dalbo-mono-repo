import { counted, type Inferred } from "dalbo-brands";
import {
  type Agent,
  agentSchema,
  type FactId,
  factIdSchema,
  type Kinds,
  type SlikNumber,
  slikNumberSchema,
  type Timestamp,
  timestampSchema,
} from "dalbo-facts";
import { rawRowOf } from "dalbo-facts/shared-test";
import type { PageRow } from "dalbo-store-interface";
import { vi } from "vitest";
import { z } from "zod";
import { lookedUp, type SlikRows, slikRowsOf } from "#src/pages/sliks.ts";

/** How many times a list has been gone through. */
const countSchema = counted("goneThrough", z.int());
type Count = Inferred<typeof countSchema>;

/** As many messages as are asked for between three agents, and how often each of their lists is gone through (slice-061). */

export const [ONE, TWO, THREE]: readonly [Agent, Agent, Agent] = [
  agentSchema.parse("cl-one"),
  agentSchema.parse("cl-two"),
  agentSchema.parse("cl-three"),
];

/** The id of a kind's row numbered `n`, its first two letters the kind's own. */
export const idAt = (kind: "sl" | "to" | "se" | "re" | "la", n: SlikNumber): FactId =>
  factIdSchema.parse(`${kind}${String(n).padStart(20, "0")}`);

/** A second for each, from one start. */
export const atSecond = (n: SlikNumber): Timestamp =>
  timestampSchema.parse(new Date(Date.UTC(2026, 11, 27) + n * 1000).toISOString());

const row = (
  type: keyof Kinds,
  id: FactId,
  author: Agent,
  fields: Parameters<typeof rawRowOf>[1],
): PageRow => ({ ...rawRowOf(type, fields), type, id, author });

/** Message `n`, from one agent to another, a request, seen, answering the one before it. */
const messageAt = (n: SlikNumber): readonly PageRow[] => {
  const [writer, reader] = n % 2 === 0 ? [ONE, TWO] : [TWO, ONE];
  const [slikId, atTime] = [idAt("sl", n), atSecond(n)];
  const before = idAt("sl", slikNumberSchema.parse(Math.max(1, n - 1)));
  return [
    row("slikWritten", slikId, writer, { writtenByAgent: writer, slikNumber: n, atTime }),
    row("slikAddressedTo", idAt("to", n), writer, { slikId, toAgent: reader, atTime }),
    row("slikSeen", idAt("se", n), reader, { slikId, seenByAgent: reader, atTime }),
    row("slikRelatesTo", idAt("re", n), writer, {
      slikId,
      toSlikId: before,
      relation: n % 3 === 0 ? "re" : "supersedes",
      atTime,
    }),
    row("rowLabelled", idAt("la", n), writer, {
      aboutKind: "slikWritten",
      aboutId: slikId,
      label: "request",
      labelledBecause: null,
      labelledAtEntry: true,
      atTime,
    }),
  ];
};

/** Every number up to `last`, from 1. */
export const upTo = (last: SlikNumber): readonly SlikNumber[] =>
  Array.from({ length: last }, (_none, at) => slikNumberSchema.parse(at + 1));

/** The rows of as many messages as `last`. */
export const manyRows = (last: SlikNumber): readonly PageRow[] =>
  upTo(last).flatMap((n) => messageAt(n));

/** A list that says each time it's gone through, by its first being read. */
const told = <R>(list: readonly R[], gone: () => void): readonly R[] => {
  const [first] = list;
  return Object.defineProperty([...list], 0, {
    get: () => {
      gone();
      return first;
    },
  });
};

/** How often each list has been gone through. */
interface Gone {
  readonly sliks: Count;
  readonly seen: Count;
  readonly relations: Count;
  readonly labels: Count;
}

interface CountedRows {
  readonly rows: SlikRows;
  readonly gone: () => Gone;
}

/** The rows as they're read, and how often each list has been gone through since. */
export const countedRows = (rows: readonly PageRow[]): CountedRows => {
  const { sliks, to, seen, relations, labels } = slikRowsOf(rows);
  const went = vi.fn<(list: keyof Gone) => void>();
  const goneThrough = (list: keyof Gone) => () => {
    went(list);
  };
  const times = (list: keyof Gone): Count =>
    countSchema.parse(went.mock.calls.filter(([each]) => each === list).length);
  return {
    rows: lookedUp({
      sliks: told(sliks, goneThrough("sliks")),
      to,
      seen: told(seen, goneThrough("seen")),
      relations: told(relations, goneThrough("relations")),
      labels: told(labels, goneThrough("labels")),
    }),
    gone: () => ({
      sliks: times("sliks"),
      seen: times("seen"),
      relations: times("relations"),
      labels: times("labels"),
    }),
  };
};
