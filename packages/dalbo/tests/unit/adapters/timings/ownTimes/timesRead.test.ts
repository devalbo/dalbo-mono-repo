import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { filePathSchema } from "dalbo-facts";
import { tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { lineOf } from "#tests/helpers/sets/programTimes.ts";

/** What a scenario's tests read of the times that its commands wrote (slice-031i, cl-vk7/910#2). */

const lineFor = (pid: typeof process.pid) =>
  JSON.stringify({
    pid,
    beganAt: 1,
    endedAt: 2,
    waitingForLocksMs: 0,
    inProgramsMs: 0,
    inStoresMs: 0,
    ownWorkMs: 1,
    nothingToDoMs: 0,
    hadCoreMs: 1,
    wantedCoreMs: 0,
  });
const fileWith = (...lines: readonly ReturnType<typeof lineFor>[]) => {
  const file = filePathSchema.parse(join(tempFolder("dalbo-times-read-"), "commands.jsonl"));
  writeFileSync(file, lines.join("\n"));
  return file;
};

describe("the line a command wrote of its times", () => {
  it("is its own, by its process, whatever half a line is beside it", () => {
    // Arrange
    const file = fileWith(lineFor(7), lineFor(8).slice(0, 40), lineFor(9), "");

    // Act
    const line = lineOf(file, 7);

    // Assert
    expect(line?.pid).toBe(7);
  });

  it.each([
    ["it's half a line", fileWith(lineFor(7).slice(0, 40))],
    ["it's no line of times", fileWith("{}")],
    ["it wrote none", fileWith("")],
    ["there's no file", filePathSchema.parse(join(tempFolder("dalbo-no-times-"), "none.jsonl"))],
    ["the file can't be read", filePathSchema.parse(tempFolder("dalbo-a-folder-"))],
  ])("is none, and nothing is thrown, where %s", (_why, file) => {
    // Act
    const line = lineOf(file, 7);

    // Assert
    expect(line).toBeUndefined();
  });
});
