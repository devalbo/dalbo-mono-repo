import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { lookUnder } from "#src/look/lookAtChecks.ts";
import { askingUnder } from "#tests/helpers/anotherProcess.ts";
import { aHome } from "#tests/helpers/underHome.ts";

/** Two at once (slice-046f1): looks made without a pause while real processes start, take workers, end and are killed. */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

type Looked = ReturnType<typeof lookUnder>;
const EACH: readonly Parameters<typeof askingUnder>[1][] = ["ends", "ends", "ends", "ends", "ends"];
const cannotTell = ({ is }: Looked) => is === "unreadable" || is === "needs-newer";
describe("a look, over and over, as suites come and go", () => {
  it("never fails, and stops none of them", async () => {
    // Arrange
    const home = aHome();
    const found = new Map<ReturnType<typeof performance.now>, Looked>();
    const looks = setInterval(() => {
      found.set(performance.now(), lookUnder(home));
    }, 0);

    // Act
    for (const then of EACH) {
      const one = await askingUnder(home, then);
      await one.closed;
    }
    // The last, since it has every worker for as long as it stays.
    const stays = await askingUnder(home, "stays");
    const during = lookUnder(home);
    stays.child.kill("SIGKILL");
    await stays.closed;
    clearInterval(looks);

    // Assert
    expect(found.size).toBeGreaterThan(EACH.length);
    expect([...found.values()].filter((each) => cannotTell(each))).toStrictEqual([]);
    expect(during).toMatchObject({ is: "seen", there: [{ suites: [{}] }] });
    expect(lookUnder(home)).toMatchObject({ is: "seen", there: [], gone: [{ suites: [{}] }] });
  });
});
