import { filePathSchema, type FileText, fileTextSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { ROOT, txWorld } from "#tests/helpers/across/txWorld.ts";
import { cli } from "#tests/helpers/cli.ts";
import { workspace } from "#tests/helpers/sliceCommands.ts";
import { askOf, BODY } from "./asksText.ts";

/** `dalbo view questions` (slice-046b): which files it reads, and what it refuses. */

const at = (name: FileText) => filePathSchema.parse(`${ROOT}/backlogs/${name}`);
const MINE = fileTextSchema.parse("for-devalbo/from-cl-rp1.md");
const asks = async () => {
  const fake = await txWorld("trio");
  const put = (name: FileText, question: FileText) =>
    fake.files.set(at(name), askOf(question, BODY).text);
  put(MINE, fileTextSchema.parse("land it?"));
  put(fileTextSchema.parse("for-cl-vk7/from-cl-rp1.md"), fileTextSchema.parse("build it?"));
  put(fileTextSchema.parse("README.md"), fileTextSchema.parse("a form?"));
  put(fileTextSchema.parse("for-devalbo/notes.md"), fileTextSchema.parse("a note?"));
  put(fileTextSchema.parse("old/from-cl-rp1.md"), fileTextSchema.parse("old one?"));
  return fake;
};

describe("dalbo view questions", () => {
  it("reads each asker's file, everybody's, and no other", async () => {
    // Arrange
    const fake = await asks();

    // Act
    const { code, printed } = await cli(fake, "view", "questions");

    // Assert
    expect(code).toBe(0);
    expect(printed.join("\n")).toContain("QUESTION");
    expect(
      printed
        .join("\n")
        .match(/\S+ \S+\?$/gmu)
        ?.toSorted(),
    ).toStrictEqual(["build it?", "land it?"]);
  });

  it("is one agent's, with --for", async () => {
    // Arrange
    const fake = await asks();

    // Act
    const { printed } = await cli(fake, "view", "questions", "--for", "cl-vk7");

    // Assert
    expect(printed.join("\n")).toContain("build it?");
    expect(printed.join("\n")).not.toContain("land it?");
  });
});

describe("dalbo view questions, one named", () => {
  it("prints one whole, by its name, of those asked of an agent where one's given", async () => {
    // Arrange
    const fake = await asks();

    // Act
    const { code, printed } = await cli(fake, "view", "questions", "cl-rp1/1", "--for", "cl-vk7");

    // Assert
    expect(code).toBe(0);
    expect(printed.join("\n")).toMatch(/^### cl-rp1 ask 1: build it\?\n[^]*start\.$/u);
  });

  it("refuses a name there's no ask of", async () => {
    // Arrange
    const fake = await asks();

    // Act
    const ran = await cli(fake, "view", "questions", "cl-rp1/9");

    // Assert
    expect(ran).toStrictEqual({
      code: 2,
      printed: [
        "dalbo: ASK_NOT_FOUND: no ask cl-rp1/9 in backlogs\n  pnpm dalbo view questions lists those there are",
      ],
    });
  });
});

describe("dalbo view questions, with nothing to read", () => {
  it("says nothing's outstanding with no asks at all", async () => {
    // Arrange
    const fake = await txWorld("trio");

    // Act
    const ran = await cli(fake, "view", "questions");

    // Assert
    expect(ran).toStrictEqual({ code: 0, printed: ["nothing outstanding"] });
  });

  it("is refused with no JSON store, and outside a repo", async () => {
    // Arrange
    const none = await txWorld("sqlite");
    const outside = workspace({ files: {} });

    // Act
    const told = await cli(none, "view", "questions");
    const away = await cli(outside, "view", "questions");
    const ran = [told, away];

    // Assert
    expect(ran.map(({ code }) => code)).toStrictEqual([2, 2]);
    expect(ran.map(({ printed }) => /[A-Z_]{6,}/u.exec(printed[0] ?? "")?.[0])).toStrictEqual([
      "JSON_STORE_REQUIRED",
      "ROOT_NOT_FOUND",
    ]);
  });
});
