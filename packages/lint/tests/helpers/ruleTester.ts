import { RuleTester } from "oxlint/plugins-dev";
import { describe, it } from "vitest";

/** oxlint's own tester for a rule, each of its cases a test of Vitest's. */

RuleTester.describe = (name, run) => {
  describe(name, () => {
    run();
  });
};
RuleTester.it = (name, run) => {
  it(name, run);
};

export const tester = new RuleTester({ languageOptions: { parserOptions: { lang: "ts" } } });
/** The same for a file with JSX in it. */
export const tsxTester = new RuleTester({
  languageOptions: { parserOptions: { lang: "tsx" } },
});

type Case = RuleTester.InvalidTestCase;

/** A case reporting `sites` sites, in the file at `filename` when given. */
export const smelly = (
  name: NonNullable<Case["name"]>,
  code: Case["code"],
  sites: 1 | 2,
  filename?: Case["filename"],
): Case => ({
  name,
  code,
  errors: Array.from({ length: sites }, () => ({ message: /./u })),
  ...(filename === undefined ? {} : { filename }),
});
