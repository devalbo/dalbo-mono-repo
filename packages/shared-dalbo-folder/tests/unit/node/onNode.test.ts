import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdirSync, writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { dirname, join } from "node:path";
import { endsWithSuite, tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it, onTestFinished, vi } from "vitest";
import { needsOnNode } from "#src/node/onNode.ts";
import { onThisProcess } from "#src/node/onThisProcess.ts";
import { folderPathSchema, placesIn } from "#src/node/places.ts";
import { openSharedDalboFolder } from "#src/open/openShared.ts";
import { checkRunSchema } from "#src/sharedRecord.contract.ts";
import { asking } from "#tests/helpers/asking.ts";

/** The interface on Node, under a home made for the test, with real processes that come and go (slice-031h2, Design 6). */

const HELPER = join(import.meta.dirname, "..", "..", "helpers", "asksForWorkers.ts");
const checked = {
  folder: checkRunSchema.shape.folder.parse("/repo"),
  branch: null,
  commit: null,
  uncommitted: null,
};
const aHome = () => folderPathSchema.parse(tempFolder("on-node-"));
const opened = (home: ReturnType<typeof aHome>) =>
  openSharedDalboFolder(needsOnNode({ home, checked }));
const said = () => {
  const write = vi.spyOn(process.stderr, "write").mockReturnValue(true);
  onTestFinished(() => {
    write.mockRestore();
  });
  return write;
};
/** Another process, once it has its workers. */
const another = async (home: ReturnType<typeof aHome>, then: "stays" | "ends") => {
  const child = endsWithSuite(
    spawn(process.execPath, [HELPER, home, then], {
      stdio: ["ignore", "pipe", "inherit"],
    }),
  );
  onTestFinished(() => void child.kill("SIGKILL"));
  await once(child.stdout, "data");
  return child;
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
    const { settings } = placesIn(home);
    mkdirSync(dirname(settings), { recursive: true });
    writeFileSync(settings, '{"pool": {"coresPercent": 100, "light": 2}}');
    const shared = opened(home);

    // Act
    const many = shared.suiteStarting(asking({ most: 1, least: 1 }));

    // Assert
    expect(many).toBe(1);
    expect(shared.runningChecks()).toMatchObject([{ run: { who }, suites: [{}] }]);
    expect(write.mock.calls).toEqual([[expect.stringContaining('Unrecognized key: "light"')]]);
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
    const child = await another(home, "stays");
    const before = shared.runningChecks();

    // Act
    child.kill("SIGKILL");
    await once(child, "close");
    const many = shared.suiteStarting(asking({ least: 1 }));

    // Assert
    expect(before).toMatchObject([{ suites: [{ suite: { pid: child.pid } }] }]);
    expect(many).toBe(Math.min(13, shared.workersInAll()));
  }, 60_000);

  it("has finished where it ends by itself, and the view shows it", async () => {
    // Arrange
    const home = aHome();
    const child = await another(home, "ends");

    // Act
    if (child.exitCode === null) await once(child, "close");
    const shared = opened(home);

    // Assert
    expect(shared.runningChecks()).toEqual([]);
    expect(shared.viewBesideRecord().inSync).toBe(true);
  }, 60_000);
});
