import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { notOnceQuick } from "#src/quick/notOnceQuick.ts";
import {
  type lineNumberSchema,
  TAG_GROUPS,
  taggedInSchema,
  type TaggedInFile,
  testFileSchema,
  type writtenTagSchema,
} from "#src/tags/tags.contract.ts";

/** QUICK-06 (slice-031g): each of the catalog's commands has one `quick+` scenario, and it's one that runs. */

const FILE = testFileSchema.parse("docs/dalbo/features/slices.feature");
const COMMANDS = new Set(["slices", "sliks-tx"].map((name) => TAG_GROUPS.command.parse(name)));
const QUICK = "test-phase:quick+";

type Line = z.input<typeof lineNumberSchema>;
interface Node {
  readonly on?: "feature" | "rule" | "scenario" | "examples" | "test";
  readonly line: Line;
  readonly tags: readonly z.input<typeof writtenTagSchema>[];
  readonly under?: readonly Line[];
}
const file = (
  path: z.input<typeof testFileSchema>,
  nodes: readonly Node[],
): readonly [typeof FILE, TaggedInFile] => {
  const at = testFileSchema.parse(path);
  const tagged = nodes.map(({ on = "scenario", line, tags, under = [] }) => ({
    file: at,
    line,
    on,
    title: null,
    tags: tags.map((tag) => ({ tag, line })),
    under,
  }));
  return [at, taggedInSchema.parse({ is: "read", tagged, notRead: [] })];
};
/** `sliks-tx` as it should be, in a file of its own, so what's found is of `slices`. */
const RIGHT = file("docs/dalbo/features/sliks-tx.feature", [
  { line: 3, tags: ["command:sliks-tx", QUICK] },
]);
const found = (...nodes: readonly Node[]) =>
  notOnceQuick(new Map([RIGHT, file(FILE, nodes)]), COMMANDS).map(({ command, at }) => [
    command,
    ...at.map(({ line }) => line),
  ]);

describe("a command's quick scenario", () => {
  it("is right as one, its command its own or its Feature's or its Rule's", () => {
    // Act, Assert
    expect(found({ line: 5, tags: ["command:slices", QUICK] })).toStrictEqual([]);
    expect(
      found(
        { on: "feature", line: 1, tags: ["command:slices"] },
        { on: "rule", line: 3, tags: [], under: [1] },
        { line: 5, tags: [QUICK], under: [1, 3] },
        { line: 9, tags: [], under: [1, 3] },
      ),
    ).toStrictEqual([]);
  });

  it("is missed where there's none", () => {
    // Act, Assert
    expect(found()).toStrictEqual([["slices"]]);
    expect(found({ line: 5, tags: ["command:slices"] })).toStrictEqual([["slices"]]);
    expect(found({ line: 5, tags: [QUICK] })).toStrictEqual([["slices"]]);
    expect(found({ line: 5, tags: ["command:slices", "test-phase:check+"] })).toStrictEqual([
      ["slices"],
    ]);
  });

  it("is one too many where there are two, both said", () => {
    // Arrange
    const two = [5, 9].map((line) => ({ line, tags: ["command:slices", QUICK] }));

    // Act, Assert
    expect(found(...two)).toStrictEqual([["slices", 5, 9]]);
    expect(
      found(
        { on: "feature", line: 1, tags: ["command:slices", QUICK] },
        { line: 5, tags: [], under: [1] },
        { line: 9, tags: [], under: [1] },
      ),
    ).toStrictEqual([["slices", 5, 9]]);
  });
});

describe("a command's quick scenario, by what it isn't", () => {
  it("isn't one that something blocks, since it never runs", () => {
    // Act, Assert
    expect(
      found({ line: 5, tags: ["command:slices", QUICK, "blocked-by:slice-002e"] }),
    ).toStrictEqual([["slices"]]);
  });

  it("isn't a TypeScript test, nor an Outline counted again by its Examples", () => {
    // Act, Assert
    expect(found({ on: "test", line: 5, tags: ["command:slices", QUICK] })).toStrictEqual([
      ["slices"],
    ]);
    expect(
      found(
        { line: 5, tags: ["command:slices", QUICK] },
        { on: "examples", line: 9, tags: [], under: [5] },
      ),
    ).toStrictEqual([]);
  });
});
