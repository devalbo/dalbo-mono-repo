import { setTimeout as after } from "node:timers/promises";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { needsOnNode } from "#src/node/onNode.ts";
import { acting } from "#tests/helpers/cases/acting.ts";
import { CHECKED } from "#tests/helpers/cases/actingSchema.ts";
import { rowsOf } from "#tests/helpers/cases/recordBySql.ts";
import { aHome } from "#tests/helpers/underHome.ts";

/** cl-rp1's case 27 of slice-031h2: a real process killed at each step of a change it makes over and over. */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

/** Killed `ms` into changes that go on and on; what the record then is, read by nothing of the package's, and by it. */
const killedAfter = async (ms: (typeof MOMENTS)[number]) => {
  const home = aHome();
  const its = acting(home, [{ does: "changes-on" }], null, 14);
  await its.begun("changes-on");
  await vi.waitFor(() => {
    expect(rowsOf(home, "select number from changes").length).toBeGreaterThan(4);
  });
  await after(ms);
  its.child.kill("SIGKILL");
  await its.ended;
  const going = rowsOf(
    home,
    "select count(*) as workers, count(distinct suites.id) as suites, count(distinct run) as runs from suites left join workers on suite = suites.id where endedAt is null",
  );
  const [last] = rowsOf(home, "select number from changes order by number desc limit 1");
  const needs = needsOnNode({ home, checked: CHECKED });
  return {
    how: its.child.signalCode,
    going,
    agrees: last?.number === needs.lastChange().number,
    read: needs.record.running().map(({ suites }) => suites.map(({ workers }) => workers.length)),
  };
};
const MOMENTS = Array.from({ length: 24 }, (_, each) => 5 + each * 3);

describe("27: killed at any step of a change", () => {
  it("leaves the record as it was before it or as after, and the last change agrees", async () => {
    // Arrange
    const whole = {
      how: "SIGKILL",
      going: [{ workers: 13, suites: 1, runs: 1 }],
      agrees: true,
      read: [[13]],
    };

    // Act
    const seen = [];
    for (const ms of MOMENTS) {
      const came = await killedAfter(ms);
      seen.push(came);
    }

    // Assert
    expect(seen).toStrictEqual(MOMENTS.map(() => whole));
  });
});
