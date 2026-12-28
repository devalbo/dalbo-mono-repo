import { type FileText, fileTextSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { checkLoggedSchema, runLoggedSchema } from "#src/commands/check/dalboCheck.contract.ts";
import { checksLogRead, loggedText, runsLogRead } from "#src/commands/check/logLines.ts";
import { runBegan, runEnded } from "#tests/helpers/across/checks/checksTold.ts";

/** The two logs' lines, written and read back (slice-003a4, Designs 3 and 13). */

const textOf = (...parts: readonly FileText[]): FileText => fileTextSchema.parse(parts.join(""));
const NONE = fileTextSchema.parse("");
const ENDED = runEnded({});
const OTHERS = runEnded({ run: "f0WdTq0aXb1cD2eF3gH4iJ" });
const STAGE = runLoggedSchema.parse({
  is: "stage",
  run: ENDED.run,
  at: "2026-12-28T02:15:00.000Z",
  stage: "static",
  how: "began",
});
const CHECKED = checkLoggedSchema.parse({
  run: ENDED.run,
  at: "2026-12-28T02:15:00.000Z",
  stage: "static",
  result: {
    check: "lint",
    place: "facts",
    how: "passed",
    fromCache: true,
    tookMs: 307,
    waitedMs: null,
    filesRead: "9a646c0fdeb3d2f2",
  },
});
/** As a line is where its writer was killed partway. */
const cutShort = (text: FileText): FileText => fileTextSchema.parse(text.slice(0, 40));

describe("the log of runs", () => {
  it("gives back each line that was added, in order", () => {
    // Arrange
    const lines = [runBegan({}), STAGE, ENDED];

    // Act
    const read = runsLogRead(textOf(...lines.map((line) => loggedText(line))));

    // Assert
    expect(read).toStrictEqual({ lines, unreadable: 0 });
  });

  it("has none where nothing's in it", () => {
    // Act, Assert
    expect(runsLogRead(NONE)).toStrictEqual({ lines: [], unreadable: 0 });
  });

  it("passes over a line cut short, counted, and has the one after it whole", () => {
    // Arrange
    const text = textOf(loggedText(runBegan({})), cutShort(loggedText(STAGE)), loggedText(ENDED));

    // Act
    const read = runsLogRead(text);

    // Assert
    expect(read).toStrictEqual({ lines: [runBegan({}), ENDED], unreadable: 1 });
  });

  it("passes over what's no line of its own, and the end of a run that never began", () => {
    // Arrange
    const odd = fileTextSchema.parse(`{"is":"paused"}\n`);
    const began = loggedText(runBegan({}));

    // Act
    const read = runsLogRead(textOf(began, odd, loggedText(OTHERS)));

    // Assert
    expect(read).toStrictEqual({ lines: [runBegan({})], unreadable: 2 });
  });
});

describe("the log of checks' results", () => {
  it("gives back each, and counts what it can't read", () => {
    // Arrange
    const text = textOf(cutShort(loggedText(CHECKED)), loggedText(CHECKED), loggedText(ENDED));

    // Act
    const read = checksLogRead(text);

    // Assert
    expect(read).toStrictEqual({ lines: [CHECKED], unreadable: 2 });
  });
});
