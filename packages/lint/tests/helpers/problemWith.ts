import type { CreateOnceRule, CreateRule } from "@oxlint/plugins";
import { RuleTester } from "oxlint/plugins-dev";
import type { SourceText } from "#src/plugins/syntax.ts";
import { z } from "zod";

/**
 * A lint rule tried on one case inside an ordinary test (slice-023j; devalbo, 2026-12-27: "yes, let's use this"), by oxlint's own tester: the one way a
 * rule is tested (slice-057a). The library would make tests of its own, and here it only runs what it's given.
 */

type Case = RuleTester.InvalidTestCase;
/** What of a rule is run, in either of oxlint's two forms; its `meta` is the library's to read. */
type Tried =
  | Readonly<Pick<CreateRule, "create">>
  | Readonly<Pick<CreateOnceRule, "create" | "createOnce">>;

/** What our rules are told by their options: one more is named here when a rule takes it. */
interface RuleOptions {
  /** `calls-nest-three-deep`'s: the first level refused. */
  readonly deepest?: 3 | 5;
  /** The throwing rules': the classes that may fail loudly. */
  readonly loud?: readonly SourceText[];
}

interface Tryable {
  readonly name: NonNullable<Case["name"]>;
  readonly code: Case["code"];
  /** Where the code is. Its ending says whether it has JSX in it, whatever `jsx` says. */
  readonly filename?: NonNullable<Case["filename"]>;
  /** Whether code with no `filename` has JSX in it. */
  readonly jsx?: true;
  /** The rule's own options. */
  readonly options?: readonly RuleOptions[];
}
/** Code the rule lets by. */
export interface Allowed extends Tryable {
  readonly errors?: never;
}
/** One find: its words, and the line it's at where that's told. */
export interface Find {
  readonly message: Case["code"] | Readonly<RegExp>;
  readonly line?: NonNullable<RuleTester.Error["line"]>;
}
/** Code it refuses, and each find it makes there. */
export interface Refused extends Tryable {
  readonly errors: readonly Find[];
}

/** Each case beside its name, for `it.each(named(CASES))("lets by: %s", …)`: Vitest cuts a `$name` at 40 characters, so two tests could read the same. */
export const named = <Each extends Tryable>(
  cases: readonly Each[],
): readonly (readonly [Each["name"], Each])[] => cases.map((each) => [each.name, each]);

/** What's wrong with how `rule` does on `each`, as the library says it, or null: it finds what the case says, and nothing else. */
export const problemWith = (rule: Tried, each: Allowed | Refused): Error | null => {
  RuleTester.describe = (_name, run) => {
    run();
  };
  RuleTester.it = (_name, run) => {
    run();
  };
  const { errors, jsx, options, ...rest } = each;
  const tester = new RuleTester({
    languageOptions: { parserOptions: { lang: jsx === true ? "tsx" : "ts" } },
  });
  const given = {
    ...rest,
    ...(options === undefined ? {} : { options: z.array(z.json()).parse(options) }),
  };
  const cases =
    errors === undefined
      ? { valid: [given], invalid: [] }
      : { valid: [], invalid: [{ ...given, errors: [...errors] }] };
  try {
    tester.run("rule", rule, cases);
    return null;
  } catch (error) {
    if (error instanceof Error) return error;
    throw error;
  }
};
