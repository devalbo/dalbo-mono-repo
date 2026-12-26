import { describe, expect, it } from "vitest";
import { docLinksRun, linksPrintedSchema } from "#src/repo/docLinks.ts";
import { spelledOnceRun } from "#src/repo/spelledOnce.ts";
import { repoOf } from "#tests/helpers/repoOf.ts";

/** What faults planted in slice-023e got by, at de893f73 (cl-rv1). */

const READ = { url: "README.md", status: 200, state: "OK" };
const link = (over: object) => ({
  url: "a.md",
  status: 200,
  state: "OK",
  parent: "README.md",
  ...over,
});

const run = (links: unknown, files: unknown) => {
  const asked: unknown[] = [];
  const report = docLinksRun([], {
    portsAt: repoOf(files),
    linksAt: (_root, words) => {
      asked.push(...words);
      return linksPrintedSchema.parse(JSON.stringify({ links }));
    },
  });
  return { report, asked };
};

describe("doc-links, which docs", () => {
  it("reads those of docs/dalbo that are kept up, and leaves out a folder of tests at the root", () => {
    // Arrange
    const files = { "docs/dalbo/lifecycle.md": "", "tests/a.md": "", "fixtures/a.md": "" };

    // Act
    const { asked } = run([], files);

    // Assert
    expect(asked.filter((word) => String(word).endsWith(".md"))).toStrictEqual([
      "docs/dalbo/lifecycle.md",
    ]);
  });
});

describe("doc-links, a link linkinator skipped", () => {
  it("isn't broken: one to the web", () => {
    // Arrange
    const web = link({ url: "https://example.com/", status: 0, state: "SKIPPED" });
    const files = { "README.md": "", "a.md": "" };
    const doc = { url: "a.md", status: 200, state: "OK" };

    // Act
    const { report } = run([READ, doc, link({}), web], files);

    // Assert
    expect(report.passed).toBe(true);
  });
});

describe("closed-sets-spelled-once, what's a set and what's source", () => {
  it("takes a number alone for no set, and reads .mts and .cts", () => {
    // Arrange
    const one = "export const ONE = [1] as const;\n";
    const sides = 'export type Side = "first" | "second";\n';

    // Act
    const alone = spelledOnceRun(
      [],
      repoOf({ "packages/a/src/a.ts": one, "packages/b/src/b.ts": one }),
    );
    const twice = spelledOnceRun(
      [],
      repoOf({ "packages/a/src/a.mts": sides, "packages/b/src/b.cts": sides }),
    );

    // Assert
    expect(alone.passed).toBe(true);
    expect(twice.lines[0]).toContain('["first","second"]');
  });
});
