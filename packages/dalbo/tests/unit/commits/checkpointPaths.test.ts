import { pagePathSchema } from "dalbo-store-interface";
import { describe, expect, it } from "vitest";
import { filePathSchema, jsonRootSchema } from "dalbo-facts";
import { changedFileSchema, checkpointPathSchema } from "#src/commits/checkpoint.contract.ts";
import { alwaysStaged, isTakenAnyway, mayStage, rootFrom } from "#src/commits/checkpointPaths.ts";
import { jsonFilesAt } from "dalbo-store-json";

/** slice-033b: which of the records' files a checkpoint takes, by name. */

const TOP = filePathSchema.parse("/repo");
const FILES = jsonFilesAt(jsonRootSchema.parse("/repo/docs/record"));
const KEPT = changedFileSchema.parse("docs/record/slices/slice-002/slice.md");

describe("what may be staged, even inside a folder named", () => {
  it.each([
    ["docs/record/store/slices/slice-001/slice.log.jsonl", true],
    ["docs/record/store/journal.jsonl", false],
    ["docs/record/store/pages-stale.jsonl", false],
    ["docs/record/store/pages-to-write/0123.json", false],
    ["docs/record/store/pages-to-write/0123.json.writing", false],
    ["docs/record/store/journal.jsonl.writing", false],
    ["docs/record/store/pages-stale.jsonl.writing", false],
    ["docs/record/store/days/2026-12-22.log.jsonl.writing", false],
    ["docs/record/slices/slice-001/slice.md.writing", false],
    ["docs/record/slices/slice-001/slice.md", true],
    ["docs/record/slices/slice-001/plan.md", true],
    ["docs/record/by-hand.md", true],
    [KEPT, false],
    ["docs/guide/notes.writing", true],
    ["docs/recorded/store/x.jsonl", true],
  ])("%s: %s", (file, may) => {
    // Act, Assert
    expect(mayStage(FILES, TOP, new Set([KEPT]))(changedFileSchema.parse(file))).toBe(may);
  });
});

describe("a path taken though nothing has changed at it", () => {
  it.each([
    ["docs/record/slices.md", true],
    ["docs/record/sliks/messages/by-cl-vk7/msg-1.md", true],
    ["docs/record/store/agents/agents.log.jsonl", true],
    ["docs/record/store/journal.jsonl", false],
    ["docs/record/roadmap.md", false],
    ["docs/guide/slices.md", false],
  ])("%s: %s", (path, taken) => {
    // Act, Assert
    expect(isTakenAnyway(FILES, TOP, checkpointPathSchema.parse(path))).toBe(taken);
  });
});

describe("the store's root, from the repo's top", () => {
  it("has a / after it, or is nothing when it's the top; and is refused when it's in neither", () => {
    // Act, Assert
    expect(rootFrom(FILES, TOP)).toBe("docs/record/");
    expect(rootFrom(jsonFilesAt(jsonRootSchema.parse("/repo")), TOP)).toBe("");
    expect(() => rootFrom(jsonFilesAt(jsonRootSchema.parse("/repository")), TOP)).toThrow(
      "the JSON store's root, /repository, isn't in the repo git gives for it, /repo",
    );
  });

  it("comes before what's always staged: the logs' folder, by-hand.md and the pages", () => {
    // Act, Assert
    expect(alwaysStaged("docs/", [pagePathSchema.parse("slices.md")])).toEqual([
      "docs/store",
      "docs/by-hand.md",
      "docs/slices.md",
    ]);
  });
});
