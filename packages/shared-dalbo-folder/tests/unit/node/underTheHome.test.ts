import { tempFolder } from "dalbo-vitest-preset";
import { afterEach, describe, expect, it, vi } from "vitest";
import { sharedDalboFolder } from "#src/node/onThisProcess.ts";
import { asking } from "#tests/helpers/asking.ts";

/** The interface under this person's home (slice-031h2): a home made for the test, never the real one. */

const HOME = tempFolder("shared-folder-");
vi.mock(import("node:os"), async (real) => {
  const os = await real();
  return { ...os, homedir: () => HOME };
});

describe("the shared folder", () => {
  afterEach(() => {
    globalThis.dalboSharedFolder = undefined;
  });

  it("is under the home, and says a suite by itself is in this folder, at no commit", () => {
    // Arrange
    const shared = sharedDalboFolder();

    // Act
    shared.suiteStarting(asking({ most: 1, least: 1 }));

    // Assert
    expect(shared.runningChecks()).toMatchObject([
      { run: { folder: process.cwd(), branch: null, commit: null, uncommitted: null } },
    ]);
  });
});
