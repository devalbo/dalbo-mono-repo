import { describe, expect, it } from "vitest";
import { z } from "zod";
import { fileTextSchema } from "#src/quick/quick.contract.ts";
import { stageEndOf } from "#src/runs/stageEnd.ts";

/** How a stage ended, by moon's own report (slice-047b, Design 5). The reports are moon 2.6.10's, tried 2026-12-27, cut to what's read. */

/** Some checks, by how moon says each ended. */
const endedSchema = z.partialRecord(
  z.enum(["root:format", "dalbo:lint", "dalbo:unit", "facts:lint", "json:lint"]),
  z.enum(["passed", "cached", "cached-from-remote", "skipped", "failed", "timed-out"]),
);
type Ended = Readonly<z.input<typeof endedSchema>>;
const reportOf = (status: "completed" | "aborted" | "terminated" | "interrupted", ended: Ended) =>
  fileTextSchema.parse(
    JSON.stringify({
      status,
      actions: [
        { label: "SyncWorkspace", status: "passed" },
        ...Object.entries(ended).map(([task, how]) => ({ label: `RunTask(${task})`, status: how })),
      ],
    }),
  );
const ALL_WELL: Ended = {
  "root:format": "passed",
  "dalbo:lint": "cached",
  "facts:lint": "skipped",
};
const TWO_FAILED: Ended = {
  "root:format": "failed",
  "dalbo:lint": "passed",
  "dalbo:unit": "timed-out",
};

describe("a stage's end", () => {
  it("passed where moon says so, and its report names none that failed", () => {
    // Act
    const end = stageEndOf({
      right: true,
      report: reportOf("completed", { ...ALL_WELL, "json:lint": "cached-from-remote" }),
      stopsAtFirst: false,
    });

    // Assert
    expect(end).toStrictEqual({ is: "passed" });
  });

  it.each([true, false])("names each that failed, whether moon's exit was right: %s", (right) => {
    // Act
    const end = stageEndOf({
      right,
      report: reportOf("completed", TWO_FAILED),
      stopsAtFirst: false,
    });

    // Assert
    expect(end).toStrictEqual({
      is: "failed",
      tasks: ["root:format", "dalbo:unit"],
      theRest: "ran",
    });
  });

  it.each<[Parameters<typeof reportOf>[0], boolean]>([
    ["aborted", true],
    ["completed", true],
    ["aborted", false],
  ])("says the rest was stopped where moon %s, asked to: %s", (status, stopsAtFirst) => {
    // Act
    const end = stageEndOf({
      right: false,
      report: reportOf(status, { "root:format": "failed" }),
      stopsAtFirst,
    });

    // Assert
    expect(end).toStrictEqual({ is: "failed", tasks: ["root:format"], theRest: "stopped" });
  });
});

describe("a stage's end that names no check", () => {
  it.each([
    [
      "is of a run told to stop, whose suites moon calls failed",
      reportOf("terminated", TWO_FAILED),
    ],
    ["is of a run stopped by a ctrl-c", reportOf("interrupted", TWO_FAILED)],
    ["was cut short", fileTextSchema.parse('{"status":"completed","acti')],
    ["has nothing this reads", fileTextSchema.parse("{}")],
    ["was never written", null],
  ])("is said not to have been read where the report %s", (_what, report) => {
    // Act
    const end = stageEndOf({ right: true, report, stopsAtFirst: false });

    // Assert
    expect(end).toStrictEqual({ is: "failed-unread" });
  });

  it("hasn't passed where moon failed and no check did, as in setting up", () => {
    // Arrange
    const report = fileTextSchema.parse(
      JSON.stringify({
        status: "completed",
        actions: [{ label: "InstallDependencies(javascript)", status: "failed" }],
      }),
    );

    // Act
    const end = stageEndOf({ right: false, report, stopsAtFirst: false });

    // Assert
    expect(end).toStrictEqual({ is: "failed-unread" });
  });
});
