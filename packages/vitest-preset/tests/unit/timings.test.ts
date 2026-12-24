import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  keepTimings,
  stepNameSchema,
  stopwatch,
  type Timing,
  timingsFileOf,
  timingsSchema,
} from "../../src/index.ts";
import { tempFolder } from "../../src/inTests/tempFolders.ts";

/** The measuring helper (src/timings.ts; slice-022a, Designs 1 and 4). */

/** A clock that moves by the steps it's given, one a call. */
const clockOf = (...readings: ReadonlyArray<Timing["ms"]>) => {
  let at = 0;
  return () => readings[at++] ?? 0;
};

describe("the stopwatch", () => {
  it("times each step in order, giving back what it ran", async () => {
    const watch = stopwatch(clockOf(10, 25, 30, 31));
    expect(await watch.step("spawn", () => Promise.resolve("ran"))).toBe("ran");
    await watch.step("migrate", () => Promise.resolve());
    expect(watch.kept()).toEqual([
      { step: "spawn", ms: 15 },
      { step: "migrate", ms: 1 },
    ]);
  });

  it("keeps a step that threw, and throws it on", async () => {
    const watch = stopwatch(clockOf(0, 7));
    await expect(watch.step("kill", () => Promise.reject(new Error("stopped")))).rejects.toThrow(
      "stopped",
    );
    expect(watch.kept()).toEqual([{ step: "kill", ms: 7 }]);
  });

  it("never keeps a negative time, should the clock go back", async () => {
    const watch = stopwatch(clockOf(5, 3));
    await watch.step("spawn", () => Promise.resolve());
    expect(watch.kept()).toEqual([{ step: "spawn", ms: 0 }]);
  });

  it("reads the real clock when given none", async () => {
    const watch = stopwatch();
    await watch.step("spawn", () => Promise.resolve());
    expect(watch.kept()[0]?.ms).toBeGreaterThanOrEqual(0);
  });

  it("refuses a step with no name", async () => {
    await expect(stopwatch().step("", () => Promise.resolve())).rejects.toThrow();
  });
});

describe("the timings kept", () => {
  it("are a file per test file, beside the reports", () => {
    expect(timingsFileOf("/a/b/storeRebuildHeld.test.ts")).toBe(
      ".check/numbers/timings/storeRebuildHeld.test.ts.json",
    );
  });

  it("are written under the package's folder, read back as they were", () => {
    const root = tempFolder("timings-");
    const file = keepTimings(root, "/a/b/rebuild.test.ts", [
      { step: stepNameSchema.parse("spawn"), ms: 12.5 },
    ]);
    expect(file).toBe(join(root, ".check/numbers/timings/rebuild.test.ts.json"));
    expect(timingsSchema.parse(JSON.parse(readFileSync(file, "utf8")))).toEqual({
      file: "rebuild.test.ts",
      steps: [{ step: "spawn", ms: 12.5 }],
    });
  });
});
