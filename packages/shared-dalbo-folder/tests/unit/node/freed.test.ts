import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { type ShownWords, shownWords } from "dalbo-brands";
import { describe, expect, it, onTestFinished, vi } from "vitest";
import { lifeInFiles } from "#src/node/life.ts";
import { placesIn } from "#src/node/places.ts";
import { momentSchema } from "#src/sharedRecord.contract.ts";
import { aFolder, newId, waits } from "#tests/helpers/lifeFolder.ts";
import {
  aHome,
  byHand,
  change,
  homeWithOne,
  opened,
  NOTHING,
} from "#tests/helpers/recordOnDisk.ts";

/** What slice-057d's review found that no test held of what's freed, and of whose files stay, by faults put in on purpose. */

describe("the next change", () => {
  it("frees the workers of a suite whose run has ended", () => {
    // Arrange
    const places = homeWithOne();
    byHand(places, shownWords("update check_runs set endedAt = since"), NOTHING);

    // Act
    change(places, { ended: [] });

    // Assert
    expect(
      byHand(places, shownWords("select 1"), shownWords("select * from workers")),
    ).toStrictEqual([]);
  });

  it("is refused where a newer dalbo closed the record while this one had it open", () => {
    // Arrange
    const places = aHome();
    const { record } = opened(places);
    byHand(places, shownWords("update record_format set format = 2, oldestAllowed = 2"), NOTHING);

    // Act
    const changing = () => record.atOnce(() => ({ changes: { ended: [] }, answer: null }));

    // Assert
    expect(changing).toThrow("needs a dalbo that knows format 2");
  });
});

describe("the file of a process that isn't one of ours", () => {
  it("stays where we may not signal it", () => {
    // Arrange
    const { life, running } = aFolder(waits);
    const theirs = join(running, `${newId()}.999999`);
    writeFileSync(theirs, "");
    const kill = vi.spyOn(process, "kill").mockImplementation(() => {
      throw Object.assign(new Error("not permitted"), { code: "EPERM" });
    });
    onTestFinished(() => {
      kill.mockRestore();
    });

    // Act
    life.clearDead();

    // Assert
    expect(existsSync(theirs)).toBe(true);
  });

  it("stays while somebody holds it, though that process is gone", () => {
    // Arrange
    const { life, home, running } = aFolder(waits);
    const id = newId();
    lifeInFiles(placesIn(home), 999_999, () => {}).hold(id);

    // Act
    life.clearDead();

    // Assert
    expect(existsSync(join(running, `${id}.999999`))).toBe(true);
  });
});

const AT = momentSchema.parse("2026-12-28T00:00:00.000Z");

/** `process.kill` as it answers for one that's there when it's looked for, and refuses the kill by `code`. */
const refusingTheKill = (code: ShownWords) => {
  const kill = vi.spyOn(process, "kill").mockImplementation((_pid, signal) => {
    if (signal === "SIGKILL") throw Object.assign(new Error(code), { code });
    return true;
  });
  onTestFinished(() => {
    kill.mockRestore();
  });
};

describe("a process that's to be ended", () => {
  it("is ended where it went between the look and the kill", () => {
    // Arrange
    const { life } = aFolder(waits);
    refusingTheKill(shownWords("ESRCH"));

    // Act
    const ending = () => {
      life.end({ id: newId(), pid: 999_999, keptAt: AT });
    };

    // Assert
    expect(ending).not.toThrow();
  });

  it("is thrown where we may not end it", () => {
    // Arrange
    const { life } = aFolder(waits);
    refusingTheKill(shownWords("EPERM"));

    // Act
    const ending = () => {
      life.end({ id: newId(), pid: 999_999, keptAt: AT });
    };

    // Assert
    expect(ending).toThrow("EPERM");
  });
});
