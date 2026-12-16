import raw from "../../catalog/commands.json" with { type: "json" };
import { catalogOf } from "./read.ts";
import type { Catalog } from "./schema.ts";

/** A catalog that isn't valid, refused at load, each fault a line (slice-016's Design 2). */
export class CatalogInvalid extends Error {}

/** The catalog from its JSON, or thrown whole, saying where: a dalbo with a broken catalog doesn't run. */
export const catalogFrom = (json: unknown): Catalog => {
  const read = catalogOf(json);
  if (read.is === "read") return read.catalog;
  throw new CatalogInvalid(`the command catalog isn't valid:\n${read.lines.join("\n")}`);
};

/**
 * dalbo's command catalog (slice-016a, Design 1): `catalog/commands.json`, imported, not read from
 * disk, so a browser has it too, and parsed once through its schema.
 */
export const CATALOG: Catalog = catalogFrom(raw);
