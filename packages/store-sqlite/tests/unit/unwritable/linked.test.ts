import { madeFile, unmadeFile } from "#tests/helpers/madeFile.ts";
import { describe, expect, it } from "vitest";
import { realpathSync, symlinkSync } from "node:fs";
import { folderOf, whileReadOnly, write } from "./given.ts";
import { filePathSchema } from "dalbo-facts";

/** A SQLite file that's a link, and whose folder it is that has to be written (slice-031a, item 54). */

/** A store, and a link to its file from a folder of its own. */
const linked = () => {
  const file = madeFile();
  const link = unmadeFile();
  symlinkSync(file, link);
  return { file, link };
};

describe("a store's file that's a link (cl-vk7's review, 3)", () => {
  it("opens with the link's own folder read-only: SQLite writes nothing there", () => {
    // Arrange
    const { link } = linked();

    // Act, Assert
    whileReadOnly(folderOf(link), () => {
      expect(() => {
        write(link);
      }).not.toThrow();
    });
  });

  it("is refused with the folder it leads to read-only, naming that one, and works again after", () => {
    // Arrange
    const { file, link } = linked();
    const folder = filePathSchema.parse(realpathSync(folderOf(file)));

    // Act, Assert
    whileReadOnly(folder, () => {
      expect(() => {
        write(link);
      }).toThrow(`${folder} can't be written`);
    });
    expect(() => {
      write(link);
    }).not.toThrow();
  });
});
