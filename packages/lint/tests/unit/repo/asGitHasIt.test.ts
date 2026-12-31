import { describe, expect, it } from "vitest";
import { docLinksRun, linksPrintedSchema } from "#src/repo/docLinks.ts";
import { repoOf } from "#tests/helpers/repoOf.ts";
import type { Words } from "#tests/helpers/written.ts";

/**
 * A link is to what git lists, by its name as git has it (cl-rv1, slice-023e). Linkinator asks the disk, and a Mac's takes
 * `readme.md` for `README.md`, where GitHub's doesn't; and a file git ignores is on one machine alone. Tried on 8.1.0.
 */

const FILES = { "README.md": "", "docs/a b.md": "", "packages/p/src/a.ts": "" };
const READ = Object.keys(FILES)
  .filter((file) => file.endsWith(".md"))
  .map((file) => ({ url: encodeURI(file), status: 200, state: "OK" }));

const run = (url: Words, parent: Words) =>
  docLinksRun([], {
    portsAt: repoOf(FILES, "lists"),
    linksAt: () =>
      linksPrintedSchema.parse(
        JSON.stringify({
          links: [...READ, { url, status: 200, state: "OK", parent }],
        }),
      ),
  });

describe("doc-links, a link linkinator found on this disk", () => {
  it.each([["readme.md"], ["Docs/a%20b.md"], ["ignored.md"], ["readme.md#a"]])(
    "is refused where git has no such name: %s",
    async (url) => {
      // Act
      const { exit, lines } = await run(url, "README.md");

      // Assert
      expect(exit).toBe(1);
      expect(lines[0]).toContain(url);
    },
  );

  it("is counted in the doc it's in, by the name git has for that", async () => {
    // Act
    const { counts } = await run("readme.md", "docs/a%20b.md");

    // Assert
    expect(counts).toStrictEqual([
      { of: "not-in-git", in: "docs/a b.md", many: 1, needsApproval: false },
    ]);
  });

  it.each([
    ["README.md"],
    ["README.md#a"],
    ["docs/a%20b.md"],
    ["packages/p/src/a.ts"],
    ["packages/p"],
    ["packages/p/"],
    ["packages"],
    ["docs/a%20b.md?plain=1"],
    // The repo's own top folder, as linkinator prints it for `..`, `../` and `/` (tried on 8.1.0, at 5dd4e30c).
    ["./"],
  ])("passes where git lists it, or a file in it: %j", async (url) => {
    // Act
    const { exit } = await run(url, "README.md");

    // Assert
    expect(exit).toBe(0);
  });
});
