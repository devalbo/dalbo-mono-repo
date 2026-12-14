import { z } from "zod";
import { KINDS, type Kinds } from "../../src/facts/kinds/all.ts";
import { rowKindSchema } from "../../src/facts/kinds/lists.ts";
import type { FactOf } from "../../src/facts/schema.ts";
import { rowOf } from "./kindRows.ts";

/** A fact of the kinds: its type, and fields its kind's schema takes. */
const kindFactSchema = z.custom<FactOf<Kinds>>((value) => {
  const head = z.looseObject({ type: rowKindSchema }).safeParse(value);
  if (!head.success) return false;
  const { type, ...fields } = head.data;
  return KINDS[type].safeParse(fields).success;
});

/** A fact of `kind`, as a store writes it, `fields` over its row. */
export const factOf = (kind: keyof Kinds, fields: Record<string, unknown> = {}): FactOf<Kinds> =>
  kindFactSchema.parse({ ...rowOf(kind, fields), type: kind });

/** A fact of `kind` from its raw fields, as a store writes it. */
export const factFrom = (kind: keyof Kinds, raw: Record<string, unknown>): FactOf<Kinds> =>
  kindFactSchema.parse({ ...KINDS[kind].parse(raw), type: kind });
