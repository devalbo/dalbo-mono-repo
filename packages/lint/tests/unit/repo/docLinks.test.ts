/** From bfg-mono-repo's tooling/scripts/tests/docs/docLinks.test.ts at 7ce6e0de0. */
import { describe, expect, it } from "vitest";
import { DOC_LINKS_USAGE, docLinksRun, linksPrintedSchema } from "#src/repo/docLinks.ts";
import type { Argv } from "#src/repo/syntaxCheck.ts";
import { repoOf } from "#tests/helpers/repoOf.ts";
import type { Files, Words } from "#tests/helpers/written.ts";

/** Which docs the link check reads, how it asks linkinator, and what it makes of the answer (src/repo/docLinks.ts). */

const DOCS = { "README.md": "", "docs/plan.md": "" };
/** Each doc as linkinator tells it, with no parent; and a link that's there. */
const README = { url: "README.md", status: "200", state: "OK" };
const READ = [README, { url: "docs/plan.md", status: "200", state: "OK" }];
const THERE = { url: "docs/plan.md", status: "200", state: "OK", parent: "README.md" };
/** A link as linkinator prints it; a doc itself has no parent. */
interface Link {
  readonly url: Words;
  readonly status: Words | undefined;
  readonly state: Words;
  readonly parent?: Words;
}
const odd = (url: Words): Link => ({ ...THERE, url });
const broken = (url: Words, status?: Words): Link => ({
  url,
  status,
  state: "BROKEN",
  parent: "docs/plan.md",
});

/** The check over `files`, linkinator printing `links`, or words of its own; and what it was asked. */
type Asked = Parameters<Parameters<typeof docLinksRun>[1]["linksAt"]>;
const run = async (links: Words | readonly Link[], files: Files, argv: Argv) => {
  const asked: { readonly root: Asked[0]; readonly words: Asked[1] }[] = [];
  const report = await docLinksRun(argv, {
    portsAt: repoOf(files, "lists"),
    linksAt: (root, words) => {
      asked.push({ root, words });
      return linksPrintedSchema.parse(
        typeof links === "string" ? links : JSON.stringify({ links }),
      );
    },
  });
  return { report, asked };
};

describe("doc-links, what it asks", () => {
  it("gives linkinator the docs, the history's and the tests' left out, and skips the web", async () => {
    // Arrange
    const files = {
      ...DOCS,
      "archive/README.md": "",
      "docs/dalbo/plans/slice-001.md": "",
      "docs/dalbo/system-of-record/notes.md": "",
      "packages/p/tests/unit/a.md": "",
      "packages/p/fixtures/a.md": "",
      "packages/p/src/a.ts": "",
    };

    // Act
    const { asked } = await run([...READ, THERE], files, ["/repo"]);

    // Assert
    expect(asked).toStrictEqual([
      {
        root: "/repo",
        words: [
          "README.md",
          "docs/plan.md",
          "--markdown",
          "--check-fragments",
          "--directory-listing",
          "--skip",
          String.raw`^https?://(?!127\.0\.0\.1:)`,
          "--format",
          "json",
        ],
      },
    ]);
  });
});

describe("doc-links, judging", () => {
  it("passes where each link goes somewhere", async () => {
    // Act
    const { report } = await run([...READ, THERE], DOCS, []);

    // Assert
    expect(report).toStrictEqual({
      exit: 0,
      counts: [],
      lines: ["doc-links ✓: 2 docs, each link to a file or heading that's there"],
    });
  });

  it("names each broken link, the doc it's in, what's wrong and what to do", async () => {
    // Arrange
    const links = [
      ...READ,
      broken("docs/gone.md", "404"),
      broken("README.md#gone", "200"),
      broken("docs/slow.md", "0"),
      broken("docs/none.md"),
    ];

    // Act
    const { report } = await run(links, DOCS, []);

    // Assert
    expect(report).toStrictEqual({
      exit: 1,
      counts: [
        { of: "no-such-heading", in: "docs/plan.md", many: 1, needsApproval: false },
        { of: "not-answered", in: "docs/plan.md", many: 2, needsApproval: false },
        { of: "not-there", in: "docs/plan.md", many: 1, needsApproval: false },
      ],
      lines: [
        "✗ docs/plan.md: docs/gone.md: not there",
        "✗ docs/plan.md: README.md#gone: no such heading in it",
        "✗ docs/plan.md: docs/slow.md: linkinator got 0 for it",
        "✗ docs/plan.md: docs/none.md: linkinator got no answer for it",
        "doc-links ✗: 4 broken: point each at where it went, or take it out",
      ],
    });
  });
});

describe("doc-links, a doc not got", () => {
  it("names a doc that linkinator itself couldn't get", async () => {
    // Arrange
    const links = [README, { url: "docs/plan.md", status: "404", state: "BROKEN" }, THERE];

    // Act
    const { report } = await run(links, DOCS, []);

    // Assert
    expect(report.lines[0]).toBe("✗ a doc itself: docs/plan.md: not there");
    expect(report.counts).toStrictEqual([
      { of: "not-there", in: "docs/plan.md", many: 1, needsApproval: false },
    ]);
  });
});

describe("doc-links, refusing to judge", () => {
  it.each([
    ["no links were read, as by a skip that covers them", READ, "2 of 2 docs, and 0 links"],
    ["a doc wasn't read", [README, THERE], "1 of 2 docs, and 1 links"],
  ])("fails where %s", async (_where, links, said) => {
    // Act
    const { report } = await run(links, DOCS, []);

    // Assert
    expect(report).toStrictEqual({
      exit: 2,
      counts: [],
      lines: [`✗ linkinator read ${said}: not judged`],
    });
  });

  it.each([[""], ["{}"]])("fails where linkinator printed %j", async (printed) => {
    // Act
    const { report } = await run(printed, DOCS, []);

    // Assert
    expect(report.lines).toStrictEqual(["✗ linkinator didn't print what it found as JSON"]);
  });

  it("fails with no docs, a git that can't list, and more than one root", async () => {
    // Arrange
    const ports = { portsAt: repoOf({}, "can't"), linksAt: () => linksPrintedSchema.parse("") };

    // Act
    const none = await run(READ, {}, []);
    const unlisted = await docLinksRun([], ports);
    const two = await run(READ, DOCS, ["a", "b"]);

    // Assert
    expect([none.report, unlisted, two.report]).toStrictEqual([
      { exit: 2, counts: [], lines: ["✗ no docs to read: not judged"] },
      { exit: 2, counts: [], lines: ["✗ git couldn't list the root's files"] },
      { exit: 2, counts: [], lines: [DOC_LINKS_USAGE] },
    ]);
  });
});

describe("doc-links, a name that can't be decoded", () => {
  it("is looked for as it's written", async () => {
    // Arrange
    const files = { ...DOCS, "docs/100%.txt": "" };

    // Act
    const listed = await run([...READ, odd("docs/100%.txt")], files, []);
    const not = await run([...READ, odd("docs/10%.txt")], files, []);

    // Assert
    expect(listed.report.exit).toBe(0);
    expect(not.report.lines[0]).toBe(
      "✗ README.md: docs/10%.txt: git has nothing of that name: look at its case, or it's ignored",
    );
  });
});
