import { z } from "zod";
import { type BrandName, brandNameSchema } from "./brand.ts";
import type { BrandRegistry } from "./brandRegistry.ts";

/** The brand `schema` carries in Zod's registry, as a brand's name; none where it carries none. */
const brandOfSchema = (schema: z.core.$ZodType): BrandName | undefined =>
  brandNameSchema.safeParse(z.globalRegistry.get(schema)?.brand).data;

/** What's looked at for its brands: anything that JSON can write. */
type Looked = z.core.util.JSONType;

const brandsOf = (value: Looked, registry: BrandRegistry): readonly BrandName[] =>
  [...registry.schemas()]
    .filter(([, schema]) => schema.safeParse(value).success)
    .map(([brand]) => brand);

const sharedBrandsOf = (a: Looked, b: Looked, registry: BrandRegistry): readonly BrandName[] => {
  const ofB = new Set(brandsOf(b, registry));
  return brandsOf(a, registry).filter((brand) => ofB.has(brand));
};

export { brandOfSchema, brandsOf, sharedBrandsOf };
