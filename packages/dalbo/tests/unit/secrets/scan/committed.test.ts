import { type ShownWords, shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { type FilePath, type filePathSchema, fileTextSchema } from "dalbo-facts";
import { type FilePorts, readAsCommitted } from "#src/secrets/scan/committed.ts";
import type { FileRead } from "#src/secrets/scan/ports.ts";
import { wsAt } from "dalbo-facts/shared-test";
import { pathOf } from "./fakeScan.ts";

/** A file read as git commits it: a link as its target's path, never followed (slice-024, A4). */

const read = (text: z.input<typeof fileTextSchema>): FileRead => ({
  is: "read",
  text: fileTextSchema.parse(text),
});

/** Ports where `a` is what `look` says, its text and its target given, each call counted. */
const portsOf = (look: Awaited<ReturnType<FilePorts["look"]>>, target: FileRead) => {
  const asked: ShownWords[] = [];
  const files: FilePorts = {
    look: () => Promise.resolve(look),
    text: () => {
      asked.push(shownWords("text"));
      return Promise.resolve(read(wsAt("localhost:4000/")));
    },
    target: () => {
      asked.push(shownWords("target"));
      return Promise.resolve(target);
    },
  };
  return { files, asked };
};

/** Ports whose `look` says each path's kind from `kinds`, a file otherwise, every path asked kept. */
const lookedOf = (
  kinds: Readonly<Record<z.input<typeof filePathSchema>, "link" | "gone" | "failed">>,
) => {
  const looked: FilePath[] = [];
  const asked: ShownWords[] = [];
  const files: FilePorts = {
    look: (path) => {
      looked.push(path);
      return Promise.resolve(kinds[path] ?? "file");
    },
    text: (path) => {
      asked.push(shownWords(`text ${path}`));
      return Promise.resolve(read("x"));
    },
    target: (path) => {
      asked.push(shownWords(`target ${path}`));
      return Promise.resolve(read("x"));
    },
  };
  return { files, looked, asked };
};

/** What a path may be that nothing is read of. */
const NOT_READ: readonly Exclude<FileRead["is"], "read">[] = ["gone", "failed"];

describe("readAsCommitted, a path's folders (A4; cl-rp1's landing review, 1)", () => {
  it("looks at each folder on the path, then the file, and reads it", async () => {
    // Arrange
    const { files, looked, asked } = lookedOf({});

    // Act
    const found = await readAsCommitted(files)(pathOf("a/b/c.md"));

    // Assert
    expect(found).toStrictEqual(read("x"));
    expect(looked).toStrictEqual(["a", "a/b", "a/b/c.md"]);
    expect(asked).toStrictEqual(["text a/b/c.md"]);
  });

  it("says a file under a folder that's a link is gone, as git sees it, and reads nothing", async () => {
    // Arrange
    const { files, asked } = lookedOf({ sub: "link" });

    // Act
    const found = await readAsCommitted(files)(pathOf("sub/b.txt"));

    // Assert
    expect(found).toStrictEqual({ is: "gone" });
    expect(asked).toStrictEqual([]);
  });

  it.each(NOT_READ)("says a file whose folder is %s is too", async (kind) => {
    // Arrange
    const { files, asked } = lookedOf({ "a/b": kind });

    // Act
    const found = await readAsCommitted(files)(pathOf("a/b/c.md"));

    // Assert
    expect(found).toStrictEqual({ is: kind });
    expect(asked).toStrictEqual([]);
  });
});

describe("readAsCommitted (A4)", () => {
  it("reads a file's text", async () => {
    // Arrange
    const { files, asked } = portsOf("file", read("x"));

    // Act
    const found = await readAsCommitted(files)(pathOf("a.md"));

    // Assert
    expect(found).toStrictEqual(read(wsAt("localhost:4000/")));
    expect(asked).toStrictEqual(["text"]);
  });

  it("reads a link as its target's path, never what it points to", async () => {
    // Arrange
    const { files, asked } = portsOf("link", read("../elsewhere/secrets.env"));

    // Act
    const found = await readAsCommitted(files)(pathOf("a.md"));

    // Assert
    expect(found).toStrictEqual(read("../elsewhere/secrets.env"));
    expect(asked).toStrictEqual(["target"]);
  });

  it("says a link whose path can't be read failed, as any file", async () => {
    // Arrange
    const { files } = portsOf("link", { is: "failed" });

    // Act
    const found = await readAsCommitted(files)(pathOf("a.md"));

    // Assert
    expect(found).toStrictEqual({ is: "failed" });
  });

  it.each(NOT_READ)("reads nothing when it's %s", async (look) => {
    // Arrange
    const { files, asked } = portsOf(look, read("x"));

    // Act
    const found = await readAsCommitted(files)(pathOf("a.md"));

    // Assert
    expect(found).toStrictEqual({ is: look });
    expect(asked).toStrictEqual([]);
  });
});
