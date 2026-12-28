import { describe, expect, it } from "vitest";
import { unknownError } from "#src/recording/trouble/watch/unknownError.ts";

/** An error dalbo doesn't know: its name, its code and where, and never what it said (slice-033d, Design 3). */

const SECRET = "Secret words";
/** What an error has beside what it says, right or wrong. */
interface Fields extends Partial<Readonly<Pick<Error, "name" | "message">>> {
  readonly code?: PropertyKey;
  readonly stack?: Error["stack"];
}

/** An error that said the secret, with these fields put on it, and no stack but one that's given. */
const errorWith = (fields: Fields): Error => {
  const error = new Error(SECRET);
  for (const [name, value] of Object.entries({ stack: undefined, ...fields })) {
    Object.defineProperty(error, name, { value });
  }
  return error;
};

const stackOf = (said: Error["message"], ...calls: readonly NonNullable<Error["stack"]>[]) =>
  [`Error: ${said}`, ...calls.map((call) => `    at ${call}`)].join("\n");

describe("an error dalbo doesn't know (slice-033d)", () => {
  it("is its name, its code, and the calls it went through in our own files, the nearest first", () => {
    // Arrange
    const stack = stackOf(
      SECRET,
      "open (node:fs:12:3)",
      "write (file:///Users/a-name/repo/packages/store-json/src/files/write.ts:40:7)",
      "run (/Users/a-name/repo/node_modules/packages/dalbo/other.js:1:1)",
      "async (file:///opt/dalbo/dist/ab12/app/bin/dalbo-Ab12_x.mjs:900:12)",
    );

    // Act
    const trouble = unknownError(errorWith({ name: "SystemError", code: "ENOSPC", stack }));

    // Assert
    expect(trouble).toStrictEqual({
      is: "unknown-error",
      name: "SystemError",
      code: "ENOSPC",
      sqliteNumber: null,
      where: [
        "packages/store-json/src/files/write.ts:40",
        "dist/ab12/app/bin/dalbo-Ab12_x.mjs:900",
      ],
    });
  });

  it.each<readonly [Error["message"], Fields]>([
    ["a name that's words", { name: SECRET }],
    ["a code that's words", { code: SECRET }],
    ["a code that's a number", { code: 7 }],
    [
      "words that look like one of its calls",
      { message: `x\n    at packages/${SECRET}/a.ts:1`, stack: stackOf(`x\n    at ${SECRET}`) },
    ],
    ["no stack", { stack: undefined }],
  ])("says nothing of %s", (_what, fields) => {
    // Act
    const trouble = unknownError(errorWith(fields));

    // Assert
    expect(trouble).toMatchObject({ name: "Error", code: null, where: [] });
    expect(JSON.stringify(trouble)).not.toContain(SECRET);
  });
});

describe("an error whose words look like our files (slice-033d)", () => {
  it("has no place where what it says was changed since, as the old words are still in its stack", () => {
    // Arrange
    const old = `${SECRET}\n    at a line of it (packages/dalbo/src/told.ts:1:1)`;
    const stack = stackOf(old, "write (/repo/packages/store-json/src/write.ts:40:7)");

    // Act
    const trouble = unknownError(errorWith({ message: "other words", stack }));

    // Assert
    expect(trouble).toMatchObject({ is: "unknown-error", where: [] });
  });

  it("takes no call from what it said, though that's a file of ours", () => {
    // Arrange
    const said = "it's this:\n    at packages/facts/src/said.ts:1:1";
    const stack = stackOf(said, "f (/r/packages/facts/src/real.ts:2:2)");

    // Act, Assert
    expect(unknownError(errorWith({ message: said, stack }))).toMatchObject({
      where: ["packages/facts/src/real.ts:2"],
    });
  });
});
