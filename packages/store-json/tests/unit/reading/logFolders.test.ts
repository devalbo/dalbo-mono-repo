import { FACTS, KINDS } from "dalbo-facts";
import { factOf, KIND_NAMES } from "dalbo-facts/shared-test";
import { z } from "zod";
import { describe, expect, it } from "vitest";
import { folderOf, foldersOf, placedBy } from "#src/reading/logFolders.ts";
import { logFolderSchema } from "#src/reading/logsNeeded.contract.ts";
import { FILES, FOLDERS, LISTS, ME } from "#tests/helpers/everyFolder.ts";
import { jsonStorage } from "#tests/helpers/madeUp.ts";

/** Each kind's rows are all in one folder, the one a read of it looks in (slice-070a, Design 1). */

/** Whether a row of a kind may leave its slice out, and so be a slice's or not. */
const mayLeaveSliceOut = ({ shape }: z.ZodObject) =>
  Object.entries<z.ZodType>(shape).some(
    ([name, field]) => name === "sliceId" && z.object({ sliceId: field }).safeParse({}).success,
  );

describe("a kind's folder", () => {
  it.each(KIND_NAMES)("of %s is where a write puts its row", async (kind) => {
    // Arrange
    const storage = jsonStorage();
    const store = await storage.open(ME, { lists: LISTS });

    // Act
    await store.write([factOf(kind, {})]);
    const logs = [...storage.files.keys()].filter((path) => FILES.isLog(path));

    // Assert
    const folder = FILES.folder(folderOf(placedBy(FACTS, kind)));
    expect(logs).toHaveLength(1);
    expect(logs.filter((log) => log.startsWith(`${folder}/`))).toStrictEqual(logs);
    expect(foldersOf(FACTS).get(kind)).toBe(folderOf(placedBy(FACTS, kind)));
  });

  it("is one of five, and there's a kind in each", () => {
    // Act
    const folders = new Set(foldersOf(FACTS).values());

    // Assert
    expect([...folders].toSorted()).toStrictEqual([...logFolderSchema.options].toSorted());
    expect(FOLDERS.map(({ folder }) => folder)).toHaveLength(folders.size);
  });

  it("is one alone, as no kind may leave its slice out: its rows would be in two", () => {
    // Arrange
    const maybeASlices = z.strictObject({ sliceId: z.literal("slice-001").optional() });

    // Act
    const inTwo = KIND_NAMES.filter((kind) => mayLeaveSliceOut(KINDS[kind]));

    // Assert
    expect(mayLeaveSliceOut(maybeASlices)).toBe(true);
    expect(inTwo).toStrictEqual([]);
  });
});
