import { availableParallelism } from "node:os";
import { describe, expect, it, onTestFinished, vi } from "vitest";
import { needsOnNode } from "#src/node/onNode.ts";
import { onThisProcess } from "#src/node/onThisProcess.ts";
import type { FolderPath } from "#src/node/places.ts";
import { openSharedDalboFolder } from "#src/open/openShared.ts";
import { askingUnder } from "#tests/helpers/anotherProcess.ts";
import { asking } from "#tests/helpers/asking.ts";
import { CHECKED as checked } from "#tests/helpers/cases/actingSchema.ts";
import { aHome, settingsWithOneUnknown } from "#tests/helpers/underHome.ts";

/** The interface on Node, under a home made for the test, with real processes that come and go (slice-031h2, Design 6). */

const opened = (home: FolderPath) => openSharedDalboFolder(needsOnNode({ home, checked }));
const said = () => {
  const write = vi.spyOn(process.stderr, "write").mockReturnValue(true);
  onTestFinished(() => {
    write.mockRestore();
  });
  return write;
};
describe("the interface on this process", () => {
  it("is the one, opened again, and has no more than the computer's limit", () => {
    // Arrange
    onTestFinished(() => {
      globalThis.dalboSharedFolder = undefined;
    });
    const home = aHome();
    const first = onThisProcess({ home, checked });

    // Act
    const again = onThisProcess({ home: aHome(), checked });

    // Assert
    expect(again).toBe(first);
    expect(first.workersInAll()).toBe(Math.max(1, Math.floor(availableParallelism() * 0.95)));
  });

  it.each([
    ["cl-rv1", "cl-rv1"],
    ["Not A Name", null],
  ])("says a run is %s's as %s, and says a setting it doesn't know once", (name, who) => {
    // Arrange
    const write = said();
    vi.stubEnv("DALBO_CLANKER", name);
    onTestFinished(() => {
      vi.unstubAllEnvs();
    });
    const home = aHome();
    settingsWithOneUnknown(home);
    const shared = opened(home);

    // Act
    const many = shared.suiteStarting(asking({ most: 1, least: 1 }));

    // Assert
    expect(many).toBe(1);
    expect(shared.runningChecks()).toMatchObject([{ run: { who }, suites: [{}] }]);
    expect(write.mock.calls).toStrictEqual([
      [expect.stringContaining('Unrecognized key: "light"')],
    ]);
  });
});

describe("a pause on this process", () => {
  it("holds it for as long as it's asked to", () => {
    // Arrange
    const { pause } = needsOnNode({ home: aHome(), checked });
    const began = performance.now();

    // Act
    pause(50);

    // Assert
    expect(performance.now() - began).toBeGreaterThan(45);
  });
});

describe("another process's suite", () => {
  it("has its workers till it's killed, and then they're free", async () => {
    // Arrange
    const home = aHome();
    const shared = opened(home);
    const { child, closed } = await askingUnder(home, "stays");
    const before = shared.runningChecks();

    // Act
    child.kill("SIGKILL");
    await closed;
    const many = shared.suiteStarting(asking({ least: 1 }));

    // Assert
    expect(before).toMatchObject([{ suites: [{ suite: { pid: child.pid } }] }]);
    expect(many).toBe(Math.min(13, shared.workersInAll()));
  }, 60_000);

  it("has finished where it ends by itself, and the view shows it", async () => {
    // Arrange
    const home = aHome();
    const { closed } = await askingUnder(home, "ends");

    // Act
    await closed;
    const shared = opened(home);

    // Assert
    expect(shared.runningChecks()).toStrictEqual([]);
    expect(shared.viewBesideRecord().inSync).toBe(true);
  }, 60_000);
});
