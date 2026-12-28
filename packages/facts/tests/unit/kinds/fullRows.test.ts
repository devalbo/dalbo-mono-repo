import { describe, expect, it } from "vitest";
import { KIND_NAMES } from "#shared-test/rows/kindFields.ts";
import { fullRawOf } from "#shared-test/rows/kindRowsFilled.ts";

describe("each kind's full row, for the stores' tests (slice-057e's review)", () => {
  it("has a value in every field, but those its rules forbid beside the rest", () => {
    // Act
    const empty = KIND_NAMES.flatMap((kind) =>
      Object.entries(fullRawOf(kind))
        .filter(([, value]) => value === null)
        .map(([field]) => `${kind}.${field}`),
    );

    // Assert
    expect(empty).toStrictEqual([
      "workDone.checkRunId",
      "workAccepted.noCheckRunReason",
      "mergeRequested.checkRunId",
      "rowSettled.movedToSliceId",
      "rowSettled.duplicatesId",
    ]);
  });
});
