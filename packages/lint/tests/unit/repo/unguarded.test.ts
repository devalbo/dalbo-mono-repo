import { describe, expect, it } from "vitest";
import { docLinksRun, linksPrintedSchema } from "#src/repo/docLinks.ts";
import { spelledOnceRun } from "#src/repo/spelledOnce.ts";
import { repoOf } from "#tests/helpers/repoOf.ts";
import type { Count, Files, Words } from "#tests/helpers/written.ts";

/** What faults planted in slice-023e got by, at de893f73 (cl-rv1). */

const READ = { url: "README.md", status: 200, state: "OK" };
interface Link {
  readonly url: Words;
  readonly status: Count;
  readonly state: Words;
  readonly parent?: Words;
}
const link = (over: Partial<Link>): Link => ({
  url: "a.md",
  status: 200,
  state: "OK",
  parent: "README.md",
  ...over,
});

const run = async (links: readonly Link[], files: Files) => {
  const asked: Words[] = [];
  const report = await docLinksRun([], {
    portsAt: repoOf(files, "lists"),
    linksAt: (_root, words) => {
      asked.push(...words);
      return linksPrintedSchema.parse(JSON.stringify({ links }));
    },
  });
  return { report, asked };
};

describe("doc-links, which docs", () => {
  it("reads those of docs/dalbo that are kept up, and leaves out a folder of tests at the root", async () => {
    // Arrange
    const files = { "docs/dalbo/lifecycle.md": "", "tests/a.md": "", "fixtures/a.md": "" };

    // Act
    const { asked } = await run([], files);

    // Assert
    expect(asked.filter((word) => word.endsWith(".md"))).toStrictEqual(["docs/dalbo/lifecycle.md"]);
  });
});

describe("doc-links, a link linkinator skipped", () => {
  it("isn't broken: one to the web", async () => {
    // Arrange
    const web = link({ url: "https://example.com/", status: 0, state: "SKIPPED" });
    const files = { "README.md": "", "a.md": "" };
    const doc = { url: "a.md", status: 200, state: "OK" };

    // Act
    const { report } = await run([READ, doc, link({}), web], files);

    // Assert
    expect(report.exit).toBe(0);
  });
});

describe("closed-sets-spelled-once, what's a set and what's source", () => {
  it("takes a number alone for no set, and reads .mts and .cts", async () => {
    // Arrange
    const one = "export const ONE = [1] as const;\n";
    const sides = 'export type Side = "first" | "second";\n';

    // Act
    const alone = await spelledOnceRun(
      [],
      repoOf({ "packages/a/src/a.ts": one, "packages/b/src/b.ts": one }, "lists"),
    );
    const twice = await spelledOnceRun(
      [],
      repoOf({ "packages/a/src/a.mts": sides, "packages/b/src/b.cts": sides }, "lists"),
    );

    // Assert
    expect(alone.exit).toBe(0);
    expect(twice.lines[0]).toContain('["first","second"]');
  });
});
