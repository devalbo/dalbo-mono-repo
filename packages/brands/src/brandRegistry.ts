import { z } from "zod";
import type { Inferred } from "./inferred.ts";
import type { BrandName } from "./brand.ts";

/**
 * Where brand names are defined. Names are one namespace per registry: each names one schema,
 * and a name can't be defined twice differently. The app uses one, `defaultBrandRegistry`, so
 * brand names are global for now; a registry is a value, so another context can have its own.
 *
 * A definition is compared by its JSON Schema, so a difference only a refinement's function
 * makes (a composite id's arity) isn't seen.
 *
 * The registry holds the first schema defined for each name. A name defined the same way again is
 * allowed, and its caller keeps the schema it made: handing back the first instead would need a
 * cast, since the registry only knows its schemas as `z.ZodType` (dalbo, 2026-12-05: devalbo,
 * "can't we zod parse to avoid the need for casting").
 */

/** What a brand is defined as: its schema's JSON Schema, as text. Branded by zod alone, being what a registry holds. */
const definitionSchema = z.string().brand<"BrandDefinition">();
type BrandDefinition = Inferred<typeof definitionSchema>;

interface RegisteredBrand {
  readonly schema: z.ZodType;
  readonly definition: BrandDefinition;
}

const definitionOf = (schema: z.ZodType): BrandDefinition =>
  definitionSchema.parse(JSON.stringify(z.toJSONSchema(schema, { unrepresentable: "any" })));

class BrandRegistry {
  private readonly myBrands = new Map<BrandName, RegisteredBrand>();

  /**
   * Defines `brand` as `plain`, the schema before it was branded, with `made`, the branded schema;
   * a throw if the name is already defined differently.
   */
  define(brand: BrandName, plain: z.ZodType, made: z.ZodType): void {
    const definition = definitionOf(plain);
    const defined = this.myBrands.get(brand);
    if (defined === undefined) {
      this.myBrands.set(brand, { schema: made, definition });
    } else if (defined.definition !== definition) {
      throw new Error(
        `brand ${brand} is already defined as ${defined.definition}, not ${definition}: brand names are one namespace`,
      );
    }
  }

  schemaOf(brand: BrandName): z.ZodType | undefined {
    return this.myBrands.get(brand)?.schema;
  }

  schemas(): ReadonlyMap<BrandName, z.ZodType> {
    return new Map([...this.myBrands].map(([brand, { schema }]) => [brand, schema]));
  }
}

const defaultBrandRegistry = new BrandRegistry();

export { BrandRegistry, defaultBrandRegistry };
