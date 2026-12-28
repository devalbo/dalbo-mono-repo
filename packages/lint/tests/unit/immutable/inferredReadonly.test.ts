/** From bfg-mono-repo's tooling/scripts/tests/lint/immutable/inferredReadonly.test.ts at 7ce6e0de0. */
import { type Allowed, named, problemWith, type Refused } from "#tests/helpers/problemWith.ts";
import { describe, expect, it } from "vitest";
import { inferredReadonly } from "#src/immutable/inferredReadonly.ts";

/**
 * inferred-readonly (src/immutable/inferredReadonly.ts): a schema's value is `Inferred<typeof schema>`,
 * readonly all the way down, never zod's `z.infer` or `z.output`, but in a schema's own type.
 */

const ALLOWED: readonly Allowed[] = [
  {
    name: "a schema's value, read through Inferred",
    code: "import type { Inferred } from 'x';\ndeclare const s: unknown;\nexport type V = Inferred<typeof s>;",
  },
  {
    name: "a schema's own type naming its output",
    code: "import type { z } from 'zod';\nexport type Of<S extends z.ZodType> = z.ZodType<z.output<S>, z.input<S>>;",
  },
  {
    name: "a schema's own type naming the output of a schema there is",
    code: "import { z } from 'zod';\nconst s = z.object({});\nexport type Of = z.ZodType<z.output<typeof s>>;",
  },
  {
    name: "a helper over any schema, naming its type parameter's output",
    code: "import type { z } from 'zod';\nexport declare const read: <S extends z.ZodType>(s: S) => z.output<S>;",
  },
  {
    name: "the same, in a function of its own that has no type parameter",
    code: "import type { z } from 'zod';\nexport type Read = <S extends z.ZodType>(s: S) => () => z.output<S>;",
  },
  {
    name: "zod's input type, before a schema reads it",
    code: "import type { z } from 'zod';\nexport type In<S extends z.ZodType> = z.input<S>;",
  },
];

const REFUSED: readonly Refused[] = [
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
];

describe("inferred-readonly", () => {
  it.each(named(ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(inferredReadonly, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(inferredReadonly, each);

    // Assert
    expect(problem).toBeNull();
  });
});
