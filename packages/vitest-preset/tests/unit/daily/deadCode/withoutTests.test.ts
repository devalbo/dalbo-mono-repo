import { describe, expect, it } from "vitest";
import { withoutTests } from "#src/daily/deadCode/withoutTests.ts";

/** knip's settings with no test in them (slice-023c1): what's left out, and what isn't. */

const SETTINGS = `// Why this is here.
{
  "ignoreIssues": { "a.ts": ["exports"] },
  "workspaces": {
    // One of them.
    "packages/one": {
      "vitest": { "config": ["vitest*.config.ts"] },
      "entry": ["bin/**/*.ts!", "tests/**/*.ts"],
      "project": ["src/**/*.ts!", "shared-test/**/*.ts", "tests/**/*.ts"],
      "ignoreDependencies": ["always", "without-tests!"],
    },
    "packages/two": { "vitest": { "config": [] }, "entry": [], "project": ["*.ts"] },
  },
}
`;

describe("knip's settings with no test in them", () => {
  it("leave out each workspace's tests alone, and have its Vitest configs as entries", () => {
    // Act
    const without = withoutTests(SETTINGS);

    // Assert
    expect(JSON.parse(without)).toStrictEqual({
      ignoreIssues: { "a.ts": ["exports"] },
      exclude: ["devDependencies"],
      workspaces: {
        "packages/one": {
          vitest: false,
          entry: ["bin/**/*.ts!", "vitest*.config.ts"],
          project: ["src/**/*.ts!", "shared-test/**/*.ts"],
          ignoreDependencies: ["always", "without-tests"],
        },
        "packages/two": { vitest: false, entry: [], project: ["*.ts"], ignoreDependencies: [] },
      },
    });
  });

  it.each([
    ["a comment after a value", '{ "workspaces": {} // why\n}'],
    ["a comment between /* and its end", '{ /* why */ "workspaces": {} }'],
    ["no workspaces", '{ "entry": [] }'],
    ["a workspace that doesn't say its entries", '{ "workspaces": { "a": { "project": [] } } }'],
  ])("aren't made from settings with %s, which is refused", (_what, text) => {
    // Act
    const making = () => withoutTests(text);

    // Assert
    expect(making).toThrow(Error);
  });
});
