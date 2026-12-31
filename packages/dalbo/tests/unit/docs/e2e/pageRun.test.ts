import { globSync, type PathLike, readFileSync } from "node:fs";
import { join } from "node:path";
import { type FileText, fileTextSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { type Block, blocksIn, pageText } from "#tests/e2e/running/page.ts";

/** Everything the install page has to copy is run by a feature in e2e/, or is here with why not (slice-078). A step holds each to the page. */

const PACKAGE = join(import.meta.dirname, "..", "..", "..", "..");
const FEATURES = join(PACKAGE, "..", "..", "docs", "dalbo", "features", "e2e");
const textOf = (file: PathLike): FileText => fileTextSchema.parse(readFileSync(file, "utf8"));

/** Not one of the ways it goes well, which is what e2e/ has (devalbo, 2026-12-31T15:13:07.380Z: "for the happy path"). */
const NOT_RUN = [
  { under: "Update it", first: "git checkout pnpm-lock.yaml", why: "going back" },
  { under: "Take it out", first: "pnpm remove dalbo", why: "having no more of it" },
];

/** A block's lines, each as far in as `indent`. */
const indented = ({ lines }: Pick<Block, "lines">, indent: PathLike) =>
  lines
    .split("\n")
    .map((line) => `${String(indent)}${line}\n`)
    .join("");

const PAGE = blocksIn(pageText());
const isLeftOut = ({ under, lines }: Block) =>
  NOT_RUN.some((one) => one.under === under && lines.startsWith(one.first));

describe("the install page's blocks", () => {
  it("are each in a feature, by its heading, but for those left out", () => {
    // Arrange
    const features = globSync("*.feature", { cwd: FEATURES }).map((file) =>
      textOf(join(FEATURES, file)),
    );
    const said = features.join("\n");

    // Act
    const missed = PAGE.filter((block) => !isLeftOut(block)).filter(
      (block) =>
        !said.includes(`by "${block.under}":\n      """\n${indented(block, "      ")}      """`),
    );

    // Assert
    expect(PAGE.length).toBeGreaterThan(NOT_RUN.length);
    expect(missed).toStrictEqual([]);
  });

  it("are every one the page has, one in a list or before the first heading too", () => {
    // Act
    const fences = pageText().match(/^[ \t]*(?:```|~~~)/gmu);

    // Assert
    expect(fences).toHaveLength(PAGE.length * 2);
  });

  it("have each that's left out, so none stays here once the page has lost it", () => {
    // Act
    const left = PAGE.filter((block) => isLeftOut(block));

    // Assert
    expect(left).toHaveLength(NOT_RUN.length);
  });

  it("are the skill's too, where it says how dalbo is installed", () => {
    // Arrange
    const skill = textOf(join(PACKAGE, "skills", "dalbo-init", "SKILL.md"));
    const install = PAGE.filter(({ under }) => under === "Install it").slice(0, 2);

    // Act
    const missed = install.filter((block) => !skill.includes(indented(block, "   ")));

    // Assert
    expect(install.map(({ language }) => language)).toStrictEqual(["yaml", "sh"]);
    expect(missed).toStrictEqual([]);
  });
});
