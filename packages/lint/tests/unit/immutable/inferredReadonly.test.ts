/** From bfg-mono-repo's tooling/scripts/tests/lint/immutable/inferredReadonly.test.ts at 7ce6e0de0. */
// @vitest-environment node
import { RuleTester } from "oxlint/plugins-dev";
import { inferredReadonly } from "#src/lint/immutablePlugin.ts";

/**
 * inferred-readonly (src/lint/immutablePlugin.ts): a schema's value is `Inferred<typeof schema>`,
 * readonly all the way down, never zod's `z.infer` or `z.output`, but in a schema's own type.
 */

const tester = new RuleTester({ languageOptions: { parserOptions: { lang: "ts" } } });

tester.run("inferred-readonly", inferredReadonly, {
  valid: [
    {
      name: "a schema's value, read through Inferred",
      code: "import type { Inferred } from 'x';\ndeclare const s: unknown;\nexport type V = Inferred<typeof s>;",
    },
    {
      name: "a schema's own type naming its output",
      code: "import type { z } from 'zod';\nexport type Of<S extends z.ZodType> = z.ZodType<z.output<S>, z.input<S>>;",
    },
    {
      name: "a helper over any schema, naming its type parameter's output",
      code: "import type { z } from 'zod';\nexport declare const read: <S extends z.ZodType>(s: S) => z.output<S>;",
    },
    {
      name: "zod's input type, before a schema reads it",
      code: "import type { z } from 'zod';\nexport type In<S extends z.ZodType> = z.input<S>;",
    },
  ],
  invalid: [
    {
      name: "z.infer with no schema named",
      code: "import type { z } from 'zod';\nexport type V = z.infer;",
      errors: [{ message: /readonly all the way down/u }],
    },
    {
      name: "z.infer of a schema",
      code: "import { z } from 'zod';\nconst s = z.object({});\nexport type V = z.infer<typeof s>;",
      errors: [{ message: /readonly all the way down/u }],
    },
    {
      name: "z.output of a named schema, as a function's return",
      code: "import { z } from 'zod';\nconst s = z.object({});\nexport declare const read: () => z.output<typeof s>;",
      errors: [{ message: /readonly all the way down/u }],
    },
  ],
});
