import { describe, expect, it } from "vitest";
import type { z } from "zod";
import type { fileTextSchema } from "dalbo-facts";
import { zipNameSchema, zipOf } from "#src/facts/export/zip.ts";
import { differingOf, sameBytes, zipFilesOf } from "#src/commands/store/rebuildZips.ts";

/** The rebuild's zips compared (slice-003a2a, implementation 5): rows each holds, bytes the same. */

const file = (name: "slice.csv" | "manifest.json", text: z.input<typeof fileTextSchema>) => ({
  name: zipNameSchema.parse(name),
  bytes: new TextEncoder().encode(text),
});

describe("two sets of a zip's files compared, a row at a time", () => {
  it("counts the rows each holds that the other doesn't, a quoted line end kept in its row", () => {
    // Arrange
    const head = "id,note\r\n";
    const first = [file("slice.csv", `${head}a,one\r\nb,"two\r\nlines"\r\n`)];
    const second = [file("slice.csv", `${head}b,"two\r\nlines"\r\nc,three\r\nd,four\r\n`)];

    // Act, Assert
    expect(differingOf(first, second)).toStrictEqual({ onlyFirst: 1, onlySecond: 2 });
  });

  it("leaves the manifest out, and takes a file with no rows, or none at all, as none", () => {
    // Arrange
    const manifest = [file("manifest.json", "{}\n"), file("slice.csv", "")];

    // Act, Assert
    expect(differingOf(manifest, [file("manifest.json", "[]\n")])).toStrictEqual({
      onlyFirst: 0,
      onlySecond: 0,
    });
  });
});

describe("a zip's files, and two zips' bytes", () => {
  it("gives a zip's files, and none for what isn't a zip", () => {
    // Arrange
    const files = [file("slice.csv", "id\r\n")];

    // Act, Assert
    expect(zipFilesOf(zipOf(files))).toStrictEqual(files);
    expect(zipFilesOf(new TextEncoder().encode("not a zip"))).toStrictEqual([]);
  });

  it("holds two zips the same only byte for byte", () => {
    // Arrange
    const zip = zipOf([file("slice.csv", "id\r\n")]);

    // Act, Assert
    expect(sameBytes(zip, zipOf([file("slice.csv", "id\r\n")]))).toBe(true);
    expect(sameBytes(zip, zipOf([file("slice.csv", "ID\r\n")]))).toBe(false);
    expect(sameBytes(zip, zip.slice(1))).toBe(false);
  });
});
