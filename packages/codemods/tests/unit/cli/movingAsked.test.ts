import { describe, expect, it } from "vitest";
import { movingAskedBy } from "#src/cli/moving/asked.ts";
import type { Source } from "#tests/helpers/onFiles.ts";

/** What's typed after `pnpm codemod move` and `rename`, read (slice-064b). */

const read = (line: Source) => movingAskedBy(line.split(" "));

describe("move, as it's typed", () => {
  it.each([
    { line: "move --from packages/a/src/old --to packages/a/src/new" },
    { line: "move --from packages/a/src/old/ --to packages/a/src/new/" },
    { line: "move --from ./packages/a/src/old --to ./packages/a/src/new" },
  ])("puts its paths straight: $line", ({ line }) => {
    // Act
    const asked = read(line);

    // Assert
    expect(asked).toStrictEqual({
      kind: "read",
      asked: {
        codemod: "move",
        moves: [{ from: "packages/a/src/old", to: "packages/a/src/new" }],
      },
      saving: "only-says",
    });
  });

  it("takes each --from with its own --to, and saves with --write", () => {
    // Act
    const asked = read("move --from a/one.ts --to b/one.ts --from a/two.ts --to b/two.ts --write");

    // Assert
    expect(asked).toMatchObject({
      asked: {
        moves: [
          { from: "a/one.ts", to: "b/one.ts" },
          { from: "a/two.ts", to: "b/two.ts" },
        ],
      },
      saving: "writes",
    });
  });
});

describe("rename, as it's typed", () => {
  it.each([
    {
      name: "Keeping.opened",
      of: "Keeping",
      withSchemaKeys: true,
      saving: "writes",
      more: " --with-schema-keys --write",
    },
    { name: "opened", of: null, withSchemaKeys: false, saving: "only-says", more: "" },
  ])("reads $name", ({ name, of, withSchemaKeys, saving, more }) => {
    // Act
    const asked = read(`rename --file ./a/one.ts --name ${name} --to openedFor${more}`);

    // Assert
    expect(asked).toStrictEqual({
      kind: "read",
      asked: {
        codemod: "rename",
        file: "a/one.ts",
        of,
        name: "opened",
        to: "openedFor",
        withSchemaKeys,
      },
      saving,
    });
  });
});

describe("what's typed wrongly", () => {
  it.each([
    { line: "move" },
    { line: "move --from a/one.ts" },
    { line: "move --from a/one.ts --to a/two.ts --to a/three.ts" },
    { line: "move --from a/one.ts --to a/one.ts" },
    { line: "move --from a --to a/b" },
    { line: "move --under a" },
    { line: "rename" },
    { line: "rename --file a/one.ts --name opened" },
    { line: "rename --file a/one.ts --name opened --to opened" },
    { line: "rename --file a/one.ts --name A.b.c --to d" },
  ])("is refused, saying why: $line", ({ line }) => {
    // Act
    const asked = read(line);

    // Assert
    expect(asked).toMatchObject({ kind: "refused", refusal: { refused: "asked-wrongly" } });
    expect(asked).toHaveProperty("refusal.because", expect.stringMatching(/\w/u));
  });

  it("is none of these two's where the word is another codemod's, or none", () => {
    // Act
    const others = [movingAskedBy(["strict-equal", "--under", "a"]), movingAskedBy([])];

    // Assert
    expect(others).toStrictEqual([null, null]);
  });
});
