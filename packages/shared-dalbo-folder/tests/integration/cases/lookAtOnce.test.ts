import { describe, expect, it } from "vitest";
import { lookUnder } from "#src/look/lookAtChecks.ts";
import { askingUnder } from "#tests/helpers/anotherProcess.ts";
import { aHome } from "#tests/helpers/underHome.ts";

/** Two at once (slice-046f1): looks made without a pause while real processes start, take workers, end and are killed. */

const SUITES = 5;
const KINDS = new Set(["no-record", "seen"]);

describe("a look, over and over, as suites come and go", () => {
  it("never fails, and stops none of them", async () => {
    // Arrange
    const home = aHome();
    const found: ReturnType<typeof lookUnder>[] = [];
    const looks = setInterval(() => {
      found.push(lookUnder(home));
    }, 0);

    // Act
    const stay = await askingUnder(home, "stays");
    for (const then of Array.from({ length: SUITES }, () => "ends" as const)) {
      const { closed } = await askingUnder(home, then);
      await closed;
    }
    const during = lookUnder(home);
    stay.child.kill("SIGKILL");
    await stay.closed;
    clearInterval(looks);
    const after = lookUnder(home);

    // Assert
    expect(found.length).toBeGreaterThan(SUITES);
    expect(found.filter(({ is }) => !KINDS.has(is))).toStrictEqual([]);
    expect(during).toMatchObject({ is: "seen", there: [{ suites: [{}] }] });
    expect(after).toMatchObject({ is: "seen", there: [], gone: [{ suites: [{}] }] });
  });
});
