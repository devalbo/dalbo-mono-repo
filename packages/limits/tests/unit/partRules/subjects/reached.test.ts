import { describe, expect, it } from "vitest";
import { importWrittenSchema } from "#src/partRules/found.ts";
import { ownNamesSchema, type OwnNames, reachedBy } from "#src/partRules/subjects/reached.ts";
import { repoPathSchema } from "#src/report.ts";
import type { Words } from "#tests/helpers/written.ts";

/** The file of dalbo's that an import comes to (slice-049c, Design 4). */

const FROM = repoPathSchema.parse("packages/dalbo/src/sliks/deep/a.ts");
const namesOf = (imports: Readonly<Record<Words, Words>>): OwnNames =>
  ownNamesSchema.parse({ imports }).imports;
const NAMES = namesOf({
  "#src/*.ts": "./src/*.ts",
  "#src/poll/*.ts": "./bin/poll/*.ts",
  "#tests/*.ts": "./tests/*.ts",
  "#one": "./src/one.ts",
  "#zod": "zod",
});
const reached = (text: Words) => reachedBy(FROM, importWrittenSchema.parse(text), NAMES);

describe("an import of dalbo's own source", () => {
  it.each([
    ["./b.ts", "src/sliks/deep/b.ts"],
    ["../b.ts", "src/sliks/b.ts"],
    ["../../b.ts", "src/b.ts"],
    ["../../../bin/b.ts", "bin/b.ts"],
    ["./../deep/./b.ts", "src/sliks/deep/b.ts"],
    ["./%62.ts", "src/sliks/deep/b.ts"],
    ["./b.ts?raw", "src/sliks/deep/b.ts"],
    ["../../../../dalbo/src/b.ts", "src/b.ts"],
    ["#src/b.ts", "src/b.ts"],
    ["#src/sliks/tx.ts", "src/sliks/tx.ts"],
    ["#src/poll/b.ts", "bin/poll/b.ts"],
    ["#one", "src/one.ts"],
    [".", "src/sliks/deep/"],
  ])("by %s is of %s", (text, path) => {
    // Act
    const is = reached(text);

    // Assert
    expect(is).toStrictEqual({ is: "source", path: `packages/dalbo/${path}` });
  });
});

describe("an import of anything else", () => {
  it.each([
    "zod",
    "node:fs",
    "#tests/a.ts",
    "#zod",
    "../../../tests/a.ts",
    "../../../../facts/src/a.ts",
  ])("by %s isn't followed", (text) => {
    // Act
    const is = reached(text);

    // Assert
    expect(is).toStrictEqual({ is: "elsewhere" });
  });

  it.each(["#none/a.ts", "#src/.ts", "#src/a.js", "#on"])(
    "by %s, which its package.json hasn't got, is said to be none of its names",
    (text) => {
      // Act
      const is = reached(text);

      // Assert
      expect(is).toStrictEqual({ is: "no-such-name" });
    },
  );
});
