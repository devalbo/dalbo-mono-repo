/** From bfg-mono-repo's tooling/scripts/tests/ratchets/codeSmells/sourceSmells.test.ts at 7ce6e0de0. */
import {
  defaultExportRule,
  handNarrowingRule,
  letRule,
} from "#src/codeSmells/rules/sourceSmells.ts";
import { type Allowed, named, problemWith, type Refused } from "#tests/helpers/problemWith.ts";
import { smelly } from "#tests/helpers/smelly.ts";
import { describe, expect, it } from "vitest";

/** code-smells' rules on code (src/codeSmells/rules/sourceSmells.ts): a `let`, a hand narrowing, and a default export. */

const LET_ALLOWED: readonly Allowed[] = [{ name: "a const", code: "const x = 1;" }];

const LET_REFUSED: readonly Refused[] = [
  smelly("a let", "let x = 1;", 1),
  smelly("a loop's let", "for (let i = 0; i < 2; i += 1) {}", 1),
];

describe("let", () => {
  it.each(named(LET_ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(letRule, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(LET_REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(letRule, each);

    // Assert
    expect(problem).toBeNull();
  });
});

const HAND_NARROWING_ALLOWED: readonly Allowed[] = [
  { name: "typeof another type", code: 'const s = typeof x === "string";' },
  { name: "typeof against a name", code: "const s = typeof x === kind;" },
  { name: "an ordering", code: 'const s = typeof x > "object";' },
  { name: "two words", code: 'const s = "object" === "object";' },
  { name: "a key in a name", code: "const s = key in x;" },
  { name: "a number in a list", code: "const s = 0 in x;" },
  { name: "a sum", code: "const s = a + b;" },
];

const HAND_NARROWING_REFUSED: readonly Refused[] = [
  smelly("typeof x === object", 'const s = typeof x === "object";', 1),
  smelly("object !== typeof x", 'const s = "object" !== typeof x;', 1),
  smelly("a key written out", 'const s = "kind" in x;', 1),
];

describe("hand-narrowing", () => {
  it.each(named(HAND_NARROWING_ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(handNarrowingRule, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(HAND_NARROWING_REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(handNarrowingRule, each);

    // Assert
    expect(problem).toBeNull();
  });
});

const DEFAULT_EXPORT_ALLOWED: readonly Allowed[] = [
  { name: "a named export", code: "export const a = 1;" },
  { name: "an export renamed", code: "const a = 1;\nexport { a as b };" },
  { name: "a re-export", code: 'export { a } from "./a.ts";' },
  { name: "a story", code: "export default {};", filename: "/p/stories/Card.stories.tsx" },
  { name: "a tool's config", code: "export default {};", filename: "/p/vite.config.ts" },
  { name: "a Vitest config", code: "export default {};", filename: "/p/checks/sets.vitest.ts" },
  {
    name: "a CSS module's types",
    code: "export default {};",
    filename: "/p/src/a.module.d.css.ts",
  },
  { name: "an oxlint plugin", code: "export default {};", filename: "/p/src/lint/flowPlugin.ts" },
  {
    name: "a Vitest config by its folder's name",
    code: "export default {};",
    filename: "/p/tests/vitest.gate.ts",
  },
  { name: "a config named so", code: "export default {};", filename: "/p/fixtures/domConfig.ts" },
  { name: "ambient declarations", code: "export default {};", filename: "/p/cssModules.d.ts" },
  { name: "knip's", code: "export default {};", filename: "/p/knip.ts" },
  { name: "Storybook's", code: "export default {};", filename: "/p/.storybook/main.ts" },
];

const DEFAULT_EXPORT_REFUSED: readonly Refused[] = [
  smelly("export default", "export default 1;", 1, "/p/src/a.ts"),
  smelly("as default", "const a = 1;\nexport { a as default };", 1, "/p/src/a.ts"),
  smelly("as a quoted default", 'const a = 1;\nexport { a as "default" };', 1, "/p/src/a.ts"),
  smelly("a re-export as default", 'export { a as default } from "./a.ts";', 1, "/p/src/a.ts"),
];

describe("default-export", () => {
  it.each(named(DEFAULT_EXPORT_ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(defaultExportRule, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(DEFAULT_EXPORT_REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(defaultExportRule, each);

    // Assert
    expect(problem).toBeNull();
  });
});
