import { describe, expect, it } from "vitest";
import { cli } from "#tests/helpers/cli.ts";
import type { Fake } from "#tests/helpers/fakeContext.ts";
import { workspace } from "#tests/helpers/sliceCommands.ts";

/** The pending file, taken by two writes at once (slice-033): the second found it gone, and crashed. */

/** A read's row pending, and a rename that fails as `error` when the write goes to take it. */
const takenAs = async (error: Error) => {
  const fake = workspace({});
  await cli(fake, "slices");
  const files = { ...fake.ctx.files, rename: () => Promise.reject(error) };
  return { ...fake, ctx: { ...fake.ctx, files } };
};

/** The commands SQLite's `commandRan` rows name. */
const ranIn = (fake: Pick<Fake, "rows">) =>
  [...fake.rows.sqlite.values()].flatMap(({ fact }) =>
    fact.type === "commandRan" ? [String(fact.commandName)] : [],
  );

describe("the pending file, gone since it was looked for", () => {
  it("is another command's: the write goes on, with its own row alone", async () => {
    // Arrange
    const fake = await takenAs(Object.assign(new Error("no such file"), { code: "ENOENT" }));

    // Act, Assert
    const told = await cli(fake, "slice", "add", "--name", "one");
    expect(told.code).toBe(0);
    expect(ranIn(fake)).toStrictEqual(["slice add"]);
  });

  it("is thrown when it can't be taken for any other reason", async () => {
    // Arrange
    const fake = await takenAs(new Error("EACCES: permission denied"));

    // Act, Assert
    await expect(cli(fake, "slice", "add", "--name", "one")).rejects.toThrow("EACCES");
  });
});
