import { setImmediate as turnOver } from "node:timers/promises";
import { describe, expect, it, vi } from "vitest";
import { crashed, crashing } from "#src/adapters/timings/processEnds.ts";
import { watching } from "#src/recording/trouble/watch/watching.ts";
import type { TroublePorts } from "#src/recording/trouble/watch/troublePorts.ts";
import { bench, RUN } from "./bench.ts";

/** Whoever waits for `crashing` ends the process after it, so a second must wait for the first one's report (cl-rp1/799#8). */
describe("two things thrown outside any call (slice-033d, Design 3)", () => {
  it("are both waited for till the first one's report is kept", async () => {
    // Arrange
    const at = bench({});
    const disk = Promise.withResolvers<null>();
    const body = Promise.withResolvers<null>();
    const reportsIn: TroublePorts["reportsIn"] = (folder) => ({
      ...at.ctx.trouble.reportsIn(folder),
      keep: async (report) => {
        await disk.promise;
        return at.ctx.trouble.reportsIn(folder).keep(report);
      },
    });
    const trouble = { ...at.ctx.trouble, crashed, reportsIn };
    const run = watching({ ...at.ctx, trouble }, RUN, () => body.promise);
    const second = vi.fn<(kept: typeof at.files.size) => void>();

    // Act
    const first = crashing(new Error("first"));
    const again = crashing(new Error("second")).then(() => {
      second(at.files.size);
    });
    await turnOver();
    const early = second.mock.calls.length;
    disk.resolve(null);
    await Promise.all([first, again]);
    body.resolve(null);
    await run;

    // Assert
    expect(early).toBe(0);
    expect(second.mock.calls).toStrictEqual([[1]]);
  });
});
