import { describe, expect, it } from "vitest";
import { kindsNoCheckRuns, CHECK_ROWS } from "#src/daily/checksOf.ts";
import { rowsWith } from "./asked.ts";

/** Which kinds of test `pnpm check` has to load by itself, since no suite in it does (slice-047c, Design 3). */

describe("the kinds no check runs", () => {
  it("are e2e and the stress cases, in this repo", () => {
    // Act
    const kinds = kindsNoCheckRuns(CHECK_ROWS);

    // Assert
    expect(kinds).toStrictEqual(["e2e", "stress"]);
  });

  it("have each kind a check leaves out, the scenarios told by what the daily runs", () => {
    // Arrange
    const rows = rowsWith("integration", { runs: ["quick", { daily: "integration" }] });

    // Act
    const kinds = kindsNoCheckRuns(rows);

    // Assert
    expect(kinds).toStrictEqual(["integration", "e2e", "stress"]);
  });
});
