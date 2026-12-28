import { copyFileSync } from "node:fs";
import { TEN_SECONDS } from "dalbo-facts";
import { NODE_TIMING } from "dalbo-facts/shared-test";
import { describe, expect, it, vi } from "vitest";
import { readMigrations, storeWithList } from "#shared-test/index.ts";
import { fileOfFour, LISTS } from "#tests/helpers/listed.ts";
import { unmadeFile } from "#tests/helpers/madeFile.ts";

/** A store's file that's another by the time its list has been read (slice-062a; cl-vk7's case). */

/** What's done once, as soon as a list has been read from the file, before the look is over. */
const after = vi.hoisted(() => ({ read: vi.fn<() => void>() }));

vi.mock(import("#src/keeping/listIn.ts"), async (real) => {
  const its = await real();
  return {
    ...its,
    listIn: (url) => {
      const list = its.listIn(url);
      after.read();
      return list;
    },
  };
});

describe("a store's file replaced as its list is read", () => {
  it("is read again, and the list given is the new file's", async () => {
    // Arrange
    const { file } = fileOfFour();
    const newer = unmadeFile();
    storeWithList(newer, LISTS.five);
    after.read.mockImplementationOnce(() => {
      copyFileSync(newer, file);
    });

    // Act
    const read = await readMigrations(file, TEN_SECONDS, NODE_TIMING);

    // Assert
    expect(read).toStrictEqual({ migrations: LISTS.five });
    expect(after.read).toHaveBeenCalledTimes(2);
  });
});
