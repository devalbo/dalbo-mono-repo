import { storeFolderSchema } from "dalbo-facts";
import { UNNAMED } from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";
import { toolSchema } from "#src/adapters/ports.ts";
import { timingOn } from "#src/adapters/timings/timings.ts";
import { watchedBy } from "#src/adapters/timings/watchedBy.ts";
import { path } from "#tests/helpers/fakeContext.ts";
import { noProcesses } from "#tests/helpers/git/scriptedGit.ts";
import { ms } from "#tests/unit/recording/trouble/watch/bench.ts";
import { stepping } from "./given.ts";

/** What's still going of a command, as a report made meanwhile has it (slice-033d, Design 4). */

const FOLDER = storeFolderSchema.parse("/store");

describe("a command's holds and steps (slice-033d)", () => {
  it("have a lock that's had and a step that's begun, till each has ended", async () => {
    // Arrange
    const timing = timingOn(stepping());
    const { times, naming, trouble } = watchedBy(timing, UNNAMED, { inTest: false, limitMs: null });
    const going = () => trouble.trouble?.going();
    await naming.notesIn(FOLDER).had("folder", naming.me());
    const told: ReturnType<typeof going>[] = [];
    const { run } = timing.processes({
      ...noProcesses([]),
      run: () => {
        told.push(going());
        return Promise.reject(new Error("no git"));
      },
    });

    // Act
    await expect(run(toolSchema.parse("git"), [], path("/r"))).rejects.toThrow("no git");
    times.held("folder", ms(1));

    // Assert
    expect(told).toMatchObject([
      {
        holds: [{ lock: "folder", since: UNNAMED.me().since, ended: false }],
        steps: [{ step: "git", inside: null, through: null, ended: false }],
      },
    ]);
    expect(going()).toStrictEqual({ holds: [], steps: [] });
  });
});
