import { StoreLocked } from "dalbo-facts";
import { steppedClock, toldBy, waitOf } from "dalbo-facts/shared-test";
import { describe, expect, it, vi } from "vitest";
import { retried } from "#src/keeping/tried.ts";
import { unmadeFile } from "#tests/helpers/madeFile.ts";

/** What a look's waits are told as (slice-062a; cl-vk7's cases). */

type Once = Parameters<typeof retried>[1];
const busy = () => {
  throw Object.assign(new Error("database is locked"), { errcode: 5 });
};

describe("a look's wait, told", () => {
  it("is told where a try was busy and the next only found the files moved", async () => {
    // Arrange
    const { timing, told } = toldBy(steppedClock());
    const once = vi
      .fn<Once>(() => [])
      .mockImplementationOnce(busy)
      .mockReturnValueOnce(null);

    // Act
    await retried(unmadeFile(), once, { lockWait: waitOf(100), timing });

    // Assert
    expect(told).toStrictEqual([{ what: "waited", lock: "sqlite", ms: 4 }]);
  });

  it("is told with the refusal where the first try is the last", async () => {
    // Arrange
    const { timing, told } = toldBy(steppedClock());

    // Act
    const ending = retried(unmadeFile(), busy, { lockWait: waitOf(0), timing });

    // Assert
    await expect(ending).rejects.toThrow(StoreLocked);
    expect(told.map(({ what }) => what)).toStrictEqual(["waited", "refused"]);
  });
});
