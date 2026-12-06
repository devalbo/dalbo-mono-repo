import type { z } from "zod";
import { defaultBrandRegistry } from "./brandRegistry.ts";
import type { BrandRegistry } from "./brandRegistry.ts";

/**
 * See docs/principles/architecture/BRANDED_TYPES.md
 */
type Branded<T, B extends string> = T & z.$brand<B>;

/**
 * A brand's name (slice-206; the user, 2026-11-16: "for the method schemaOf, can we have a branded
 * string type for brands?"): a PascalCase family, then any parts after a colon, each PascalCase or
 * a lowercase word that may hold hyphens or dots, as a templated brand fills them in
 * (`BrandedNumber:Milliseconds`, `PrefixKeyId:player:SeatNumberKey`, `GameStrategyName:coin-race`).
 * Checked here and asserted, as every brand is made: the registry is what `branded` registers
 * through, so a name can't be one of its brands.
 */
type BrandName = Branded<string, "BrandName">;

const BRAND_NAME =
  /^[A-Z][A-Za-z0-9]*(?::(?:[A-Z][A-Za-z0-9]*|[a-z][a-z0-9]*(?:[-.][a-z0-9]+)*))*$/u;

const isBrandName = (raw: unknown): raw is BrandName =>
  typeof raw === "string" && BRAND_NAME.test(raw);

/** `raw` as a brand's name, or a throw saying what one is. */
const brandNameOf = (raw: string): BrandName => {
  if (!isBrandName(raw)) {
    throw new Error(
      `${JSON.stringify(raw)} isn't a brand's name: a PascalCase family, then any :-parts, each PascalCase or lowercase, with hyphens or dots`,
    );
  }
  return raw;
};

/** The name of `V`'s brand: `BrandOf<UuidKey>` is `"UuidKey"`. */
type BrandOf<V> = V extends z.$brand<infer N extends string> ? N : never;

/**
 * `S`, branded `B`: still an `S` (its `.min`, `.optional`, `.extend`), its output `B`'s. Written as
 * zod's own `.brand<B>()` gives it, so a schema zod brands is one with no cast, even while `B` is
 * still generic; for any one name it's zod's `$ZodBranded`.
 */
type BrandedSchema<S extends z.ZodType, B extends string> = PropertyKey extends B
  ? S
  : z.core.$ZodBranded<S, B>;

/** A brand as a value: its name, and its schema, defined once in its registry. */
interface Brand<B extends string, S extends z.ZodType> {
  readonly name: B;
  readonly schema: () => BrandedSchema<S, B>;
}

const branded = <B extends string, S extends z.ZodType>(
  name: B,
  schema: S,
  registry: BrandRegistry,
): Brand<B, S> => {
  const brand = brandNameOf(name);
  const made: BrandedSchema<S, B> = schema.meta({ brand }).brand<B>();
  registry.define(brand, schema, made);
  return { name, schema: () => made };
};

const defaultBranded = <B extends string, S extends z.ZodType>(name: B, schema: S): Brand<B, S> =>
  branded(name, schema, defaultBrandRegistry);

/**
 * `schema`, its output in the family `F`: a brand many schemas share, one for each kind of value (a
 * refusal, an anomaly, a finding: roadmap slice-224), so the compiler refuses a value of one family
 * where another's is expected while each schema stays its own. The brand is on the value, never on
 * a literal inside it, so a union told apart by a literal still narrows on it. Not in a registry,
 * whose names are each one schema's, and not recorded on the schema: a family names a TypeScript
 * type, where a schema describes the wire for any reader (clanker-1's review of slice-224).
 */
const familyBranded = <F extends string, S extends z.ZodType>(
  family: F,
  schema: S,
): BrandedSchema<S, F> => {
  brandNameOf(family);
  return schema.brand<F>();
};

export type { Branded, BrandOf, Brand, BrandedSchema, BrandName };
export { branded, brandNameOf, defaultBranded, familyBranded, isBrandName };
