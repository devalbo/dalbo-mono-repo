import { defaultBranded } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import { z } from "zod";

/**
 * One of an enum's values, written into a CHECK as an SQL literal: letters, digits and dashes only,
 * so nothing in it can end the literal (a kind's name, `sliceAdded`, is one: slice-003a2a).
 */
export const enumLiteralSchema = defaultBranded(
  "EnumLiteral",
  z.string().regex(/^[A-Za-z0-9-]+$/u, "an enum value is letters, digits and dashes"),
).schema();
export type EnumLiteral = Inferred<typeof enumLiteralSchema>;
