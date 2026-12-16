import { shownWords, type ShownWords } from "dalbo-brands";
import type { z } from "zod";
import { type Catalog, catalogSchema } from "./schema.ts";

/** A catalog read: valid by its schema, or refused whole, each fault a line saying where. */
export type CatalogRead =
  | { readonly is: "read"; readonly catalog: Catalog }
  | { readonly is: "invalid"; readonly lines: readonly ShownWords[] };

/** Where an issue is, as a person reads it: `commands[3].options[1]`. */
const placeOf = (path: readonly PropertyKey[]): string =>
  path
    .map((part, index) => {
      if (typeof part === "number") return `[${String(part)}]`;
      return index === 0 ? String(part) : `.${String(part)}`;
    })
    .join("");

/** Each issue a line: its place, then what's wrong; the catalog's top when it has no place. */
const linesOf = (error: z.ZodError): readonly ShownWords[] =>
  error.issues.map(({ path, message }) =>
    shownWords(`${path.length === 0 ? "the catalog" : placeOf(path)}: ${message}`),
  );

/**
 * The one way the catalog is read (slice-016's Design 2): parsed through its zod schema, so every
 * type of it is the schema's, and refused whole when it isn't valid, saying where.
 */
export const catalogOf = (raw: unknown): CatalogRead => {
  const parsed = catalogSchema.safeParse(raw);
  return parsed.success
    ? { is: "read", catalog: parsed.data }
    : { is: "invalid", lines: linesOf(parsed.error) };
};
