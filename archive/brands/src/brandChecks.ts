import { z } from "zod";
import { isBrandName } from "./brand.ts";
import type { BrandName } from "./brand.ts";
import type { BrandRegistry } from "./brandRegistry.ts";

/** The brand `schema` carries in Zod's registry, as a brand's name; none where it carries none. */
const brandOfSchema = (schema: z.core.$ZodType): BrandName | undefined => {
  const brand = z.globalRegistry.get(schema)?.brand;
  return isBrandName(brand) ? brand : undefined;
};

const brandsOf = (value: unknown, registry: BrandRegistry): readonly BrandName[] =>
  [...registry.schemas()]
    .filter(([, schema]) => schema.safeParse(value).success)
    .map(([brand]) => brand);

const sharedBrandsOf = (a: unknown, b: unknown, registry: BrandRegistry): readonly BrandName[] => {
  const ofB = new Set(brandsOf(b, registry));
  return brandsOf(a, registry).filter((brand) => ofB.has(brand));
};

export { brandOfSchema, brandsOf, sharedBrandsOf };
