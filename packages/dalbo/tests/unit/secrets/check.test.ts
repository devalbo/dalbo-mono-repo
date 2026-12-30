import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { filePathSchema, fileTextSchema, agentSchema, type HeldStore } from "dalbo-facts";
import { checkOf, exitOf, type Given } from "#src/secrets/check.ts";
import { exportedOf, textsOf, zipWith } from "#tests/helpers/exportZips.ts";
import { ANY_FACT } from "#src/commands/copying/held.ts";
import { rawRowOf, joined, wsAt } from "dalbo-facts/shared-test";

/**
 * `bin/scrubCheck.ts`'s judging (slice-012a, Design 4, before; C3): rows read by kind and by file,
 * each it would change named by where it is, never by what's in it; an empty read judged by what
 * was given.
 */

const ME = agentSchema.parse("cl-vk7");
const SECRET = wsAt(joined("someone", ":a-secret@localhost:9/"));

/** A row's fields, as the fixture takes them. */
type Fields = Parameters<typeof rawRowOf>[1];

/** A row of `kind`, `fields` over the fixture's, as `ME`'s. */
const kept = (kind: Parameters<typeof rawRowOf>[0], fields: Fields = {}) => ({
  fact: ANY_FACT.parse({ type: kind, ...rawRowOf(kind, fields) }),
  author: ME,
});

const ran = (fields: Fields) => kept("commandRan", fields);

/** An export holding the rows given: one clean, and those of the test. */
const exportOf = (...more: readonly ReturnType<typeof ran>[]) =>
  exportedOf([ran({ commandTyped: "dalbo slices --owner cl-vk7" }), ...more]);

/** A file the check is given, its text as written. */
const file = (
  path: z.input<typeof filePathSchema>,
  text: z.input<typeof fileTextSchema> | null,
): Given => ({
  file: filePathSchema.parse(path),
  text: text === null ? null : fileTextSchema.parse(text),
});

/** A pending file's line, as dalbo writes one. */
const pendingLine = (fields: Fields, missing: readonly HeldStore[] | null = null) =>
  JSON.stringify({ ...ran(fields), missing });

describe("the check over an export (Design 4)", () => {
  it("counts the rows by kind and, with nothing to change, exits 0", async () => {
    // Arrange
    const zip = await exportOf();

    // Act
    const checked = checkOf(zip, [], []);

    // Assert
    expect(checked).toStrictEqual({
      is: "read",
      lines: ["rows read, by kind:", "  commandRan: 1", "nothing it would change"],
      changed: 0,
    });
    expect(exitOf(checked)).toBe(0);
  });

  it("names each row it would change by kind, id and field, never what's in it, and exits 1", async () => {
    // Arrange
    const zip = await exportedOf([
      ran({
        commandTyped: `dalbo slices --relay ${SECRET}`,
        resolvedToCommand: `dalbo slices --relay ${SECRET}`,
      }),
      ran({ invokedBecause: joined("p", "assword=hunter2") }),
      kept("runStarted", { targetsTyped: `blk-1 -- "dalbo slices --relay ${SECRET}"` }),
      kept("runStarted", { targetsTyped: `blk-1 -- "open ${SECRET}` }),
      kept("runStarted", { targetsTyped: 'blk-2 -- "dalbo slices"' }),
      kept("runEnded", { errorMessage: `refused ${SECRET}` }),
      kept("runEnded", { errorMessage: null }),
      kept("repoNamed"),
    ]);

    // Act
    const checked = checkOf(zip, [], []);

    // Assert
    expect(exitOf(checked)).toBe(1);
    const shown = checked.is === "read" ? checked.lines : [];
    expect(shown.join("\n")).not.toContain("a-secret");
    expect(shown.join("\n")).not.toContain("hunter2");
    expect(shown.filter((line) => line.startsWith("  commandRan "))).toHaveLength(3);
    expect(shown.filter((line) => line.endsWith(": targetsTyped"))).toHaveLength(2);
    expect(shown.filter((line) => line.endsWith(": errorMessage"))).toHaveLength(1);
    expect(shown).toContain("it would change 6:");
  });
});

describe("an export the check refuses (Design 4; C3)", () => {
  it("refuses an export with no row, whatever else is given, and one it can't read (C3)", async () => {
    // Arrange
    const none = await exportedOf([]);
    const exported = await exportOf();
    const strange = await zipWith({ ...textsOf(exported), "other.csv": "x\r\n" });

    // Act
    const empty = checkOf(none, [], [file("/m/msg-1.md", "a line")]);

    // Assert
    expect(empty).toStrictEqual({
      is: "refused",
      why: "the export has no row, so nothing was looked at",
    });
    expect(exitOf(empty)).toBe(2);
    expect(checkOf(new Uint8Array([1, 2]), [], [])).toMatchObject({ is: "refused" });
    expect(checkOf(strange, [], [])).toMatchObject({
      is: "refused",
      why: "the export can't be read: other.csv isn't a kind of dalbo's facts",
    });
  });
});

describe("the check over pending files (Design 4; C3)", () => {
  it("names a pending row it would change by file, line and field; an empty one counts 0", async () => {
    // Arrange
    const zip = await exportOf();
    const pending = file(
      "/p/0123.jsonl",
      [
        pendingLine({ commandTyped: "dalbo slices" }),
        "torn {",
        "",
        pendingLine({ commandTyped: `dalbo slices --relay ${SECRET}` }, ["evolu"]),
      ].join("\n"),
    );

    // Act
    const checked = checkOf(zip, [pending, file("/p/0123.jsonl.draining-1", "")], []);

    // Assert
    expect(checked).toMatchObject({
      is: "read",
      lines: [
        "rows read, by kind:",
        "  commandRan: 1",
        "by file:",
        "  /p/0123.jsonl: 2 rows",
        "  /p/0123.jsonl.draining-1: 0 rows",
        "it would change 1:",
        "  /p/0123.jsonl:4: commandTyped",
      ],
    });
  });
});

describe("the check over text files beside an export (Design 4; C3)", () => {
  it("judges a text file whole by shape, a change by line; a mistyped option in prose is left", async () => {
    // Arrange
    const zip = await exportOf();
    const message = file("/m/msg-9.md", `# a message\n\nsee ${SECRET}\nthen --rely hunter2\n`);

    // Act
    const checked = checkOf(zip, [], [message, file("/m/msg-8.md", "clean")]);

    // Assert
    expect(checked).toMatchObject({
      is: "read",
      lines: [
        "rows read, by kind:",
        "  commandRan: 1",
        "by file:",
        "  /m/msg-9.md: 4 lines",
        "  /m/msg-8.md: 1 lines",
        "it would change 1:",
        "  /m/msg-9.md:3: a relay address",
      ],
    });
  });
});

describe("a file the check refuses (C3)", () => {
  it("refuses a file it can't read, and an empty text file, by name (C3)", async () => {
    // Arrange
    const zip = await exportOf();

    // Act, Assert
    expect(checkOf(zip, [file("/p/gone.jsonl", null)], [])).toStrictEqual({
      is: "refused",
      why: "/p/gone.jsonl can't be read",
    });
    expect(checkOf(zip, [], [file("/m/gone.md", null)])).toMatchObject({ is: "refused" });
    expect(checkOf(zip, [], [file("/m/empty.md", "")])).toStrictEqual({
      is: "refused",
      why: "/m/empty.md is empty, so nothing was looked at",
    });
  });
});

describe("text files alone, no export (slice-022c, Design 4)", () => {
  it("counts the files, and names each line it would change, never its words", () => {
    // Act
    const clean = checkOf(null, [], [file("/t/a.ts", "a line\nanother")]);
    const leaking = checkOf(null, [], [file("/t/a.ts", "a line"), file("/t/b.ts", `x\n${SECRET}`)]);

    // Assert
    expect(clean).toStrictEqual({
      is: "read",
      lines: ["1 files read", "nothing it would change"],
      changed: 0,
    });
    expect(leaking).toStrictEqual({
      is: "read",
      lines: ["2 files read", "it would change 1:", "  /t/b.ts:2: a relay address"],
      changed: 1,
    });
    expect(exitOf(leaking)).toBe(1);
  });

  it("refuses nothing given, a pending file with no export, and a file it can't read", () => {
    // Act, Assert
    expect(checkOf(null, [], [])).toMatchObject({ is: "refused" });
    expect(checkOf(null, [file("/p.jsonl", "")], [])).toMatchObject({
      is: "refused",
      why: "a pending file is read beside an export",
    });
    expect(checkOf(null, [], [file("/t/gone.ts", null)])).toMatchObject({ is: "refused" });
  });
});
