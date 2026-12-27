/** From bfg-mono-repo's packages/testing/game-testing/tests/lint/boundedIntegers.test.ts at 7ce6e0de0. */
import { noPlainSchemaLeaf } from "#src/plugins/closedSets/closedSetsSchemas.ts";
import type { SourceText } from "#src/plugins/syntax.ts";
import { tester } from "#tests/helpers/ruleTester.ts";

/**
 * no-plain-schema-leaf on numbers (src/plugins/closedSetsSchemas.ts): an integer bounded at both ends
 * is a closed set of values, as check A counts it (the user, 2026-10-31: "Yes, match check A").
 */

/** `source` in a module that imports zod as `z`. */
const withZod = (source: SourceText): SourceText => `import { z } from "zod";\n${source}`;

tester.run("no-plain-schema-leaf, on numbers", noPlainSchemaLeaf, {
  valid: [
    {
      name: "an integer bounded at both ends",
      code: withZod("const pick = z.number().int().min(1).max(5);"),
    },
    { name: "an int bounded at both ends", code: withZod("const pick = z.int().gte(0).lt(10);") },
    { name: "a 32-bit integer, bounded by its kind", code: withZod("const n = z.int32();") },
    {
      name: "a bounded integer read for a property, not called on",
      code: withZod("const about = z.number().int().min(0).max(9).description;"),
    },
  ],
  invalid: [
    {
      name: "a plain number from zod's mini subpath",
      code: 'import * as mini from "zod/mini";\nconst n = mini.number();',
      errors: 1,
    },
    {
      name: "an integer with only a lower bound",
      code: withZod("const n = z.number().int().min(0);"),
      errors: 1,
    },
    {
      name: "a number bounded at both ends that isn't an integer",
      code: withZod("const share = z.number().min(0).max(1);"),
      errors: 1,
    },
  ],
});
