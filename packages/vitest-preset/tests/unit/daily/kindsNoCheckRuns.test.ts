import { describe, expect, it } from "vitest";
import { kindsNoCheckRuns } from "#src/daily/devCheckFiles.ts";
import { OURS } from "./asked.ts";

/** Which kinds of test `pnpm check` has to load by itself, since no suite in it does (slice-047c, Design 3). */

const scriptsOf = (all: Parameters<typeof kindsNoCheckRuns>[0]) =>
  JSON.stringify({ scripts: { "check:all": `DALBO_TEST_RUN=whole moon run ${all} --force` } });

describe("the kinds no check runs", () => {
  it("are the stress cases, in this repo", () => {
    // Act
    const kinds = kindsNoCheckRuns(OURS["package.json"] ?? "");

    // Assert
    expect(kinds).toEqual(["stress"]);
  });

  it("have each kind a check leaves out, the scenarios told by what the daily runs", () => {
    // Arrange
    const packageJson = scriptsOf(":coverage :seams :scenarios-whole :typecheck");

    // Act
    const kinds = kindsNoCheckRuns(packageJson);

    // Assert
    expect(kinds).toEqual(["integration", "property", "stress"]);
  });
});
