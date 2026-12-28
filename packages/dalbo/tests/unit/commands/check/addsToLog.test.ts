import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { nonEmptyFreeText } from "dalbo-brands";
import { filePathSchema, fileTextSchema } from "dalbo-facts";
import { tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { nodeAddsToLog } from "#src/adapters/node/kept/checkLogs.ts";
import { loggedText, runsLogRead } from "#src/commands/check/logLines.ts";
import { runBegan } from "#tests/helpers/across/checks/checksTold.ts";

/** The logs of checks on a real disk (slice-003a4, Design 3). */

const runForSchema = nonEmptyFreeText("what a run of checks was for");

describe("a line added to a log", () => {
  it("makes the log and its folder, and leaves what's there as it was", async () => {
    // Arrange
    const log = filePathSchema.parse(join(tempFolder("dalbo-check-log-"), "store", "a.log.jsonl"));

    // Act
    await nodeAddsToLog(log, fileTextSchema.parse("one\n"));
    await nodeAddsToLog(log, fileTextSchema.parse("two\n"));

    // Assert
    await expect(readFile(log, "utf8")).resolves.toBe("one\ntwo\n");
  });

  it("is whole beside every other added at the same time, long ones too", async () => {
    // Arrange
    const log = filePathSchema.parse(join(tempFolder("dalbo-check-log-"), "a.log.jsonl"));
    const lines = Array.from({ length: 100 }, (_, at) =>
      runBegan({ runFor: runForSchema.parse(`${String(at)} ${"long ".repeat(400)}`.trim()) }),
    );

    // Act
    await Promise.all(lines.map((line) => nodeAddsToLog(log, loggedText(line))));

    // Assert
    const text = await readFile(log, "utf8");
    const { lines: read, unreadable } = runsLogRead(fileTextSchema.parse(text));
    expect(unreadable).toBe(0);
    expect(new Set(read)).toStrictEqual(new Set(lines));
  });
});
