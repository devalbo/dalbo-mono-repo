import {
  commandNameSchema,
  type HeldLock,
  heldLockSchema,
  type Holder,
  pidSchema,
  timestampSchema,
} from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { shownWords } from "dalbo-brands";
import { type LocksTold, locksTold, wentOn } from "#src/recording/trouble/held.ts";
import { type ClockMs, timeOf } from "#src/recording/row.ts";
import {
  type Moment,
  momentSchema,
  type StepDone,
} from "#src/recording/trouble/trouble.contract.ts";
import { type Ms, ms } from "#tests/unit/recording/trouble/watch/bench.ts";

/** Each wait and each hold by itself, as a command's locks tell them (slice-033d, Design 4). */

const NOTED: Pick<Holder, "since"> = { since: timestampSchema.parse("2026-12-28T04:00:00.123Z") };
const folder: HeldLock = heldLockSchema.parse("folder");
const sqlite: HeldLock = heldLockSchema.parse("sqlite");

/** A command's locks, by a clock the test moves; for people it's the same time after 1970. */
interface Locks {
  readonly told: LocksTold;
  readonly pass: (by: Ms) => void;
}
const locks = (): Locks => {
  const times: Moment[] = [momentSchema.parse(0)];
  const moment = () => times.at(-1) ?? momentSchema.parse(0);
  const now = (): ClockMs => ms(moment());
  return {
    told: locksTold({ moment, now }),
    pass: (by) => {
      times.push(momentSchema.parse(moment() + by));
    },
  };
};
const waitOf = (lock: HeldLock, waited: Ms) => ({ lock, waitedMs: ms(waited), seen: [] });
const step = (name: Parameters<typeof shownWords>[0], from: Ms, to: Ms): StepDone => ({
  step: shownWords(name),
  kind: "store",
  inside: null,
  through: null,
  ended: true,
  from: momentSchema.parse(from),
  to: momentSchema.parse(to),
});

describe("what a command's locks came to (slice-033d)", () => {
  it("is each wait and hold, from when it began, and is given once", () => {
    // Arrange
    const { told, pass } = locks();
    pass(30);
    told.times.waited(waitOf(folder, 30));
    told.had(folder, NOTED);
    pass(20);
    told.times.held(folder, ms(20));

    // Act
    const [first, again] = [told.take(), told.take()];

    // Assert
    expect(first).toStrictEqual({
      waits: [{ from: 0, to: 30, wait: waitOf(folder, 30), refused: false }],
      holds: [{ from: 30, to: 50, lock: "folder", since: NOTED.since, ended: true }],
    });
    expect(again).toStrictEqual({ waits: [], holds: [] });
  });

  it("has a hold no note was left for by when it began, and never by an older one's note", () => {
    // Arrange
    const { told, pass } = locks();
    told.had(sqlite, NOTED);
    told.times.held(sqlite, ms(0));
    pass(500);
    told.times.held(sqlite, ms(100));

    // Act
    const { holds } = told.take();

    // Assert
    expect(holds.map(({ since }) => since)).toStrictEqual([NOTED.since, timeOf(ms(400))]);
  });
});

describe("a lock given up, and one still waited for (slice-033d)", () => {
  it("has the last wait for that lock given up, and no other", () => {
    // Arrange
    const { told } = locks();
    told.times.waited(waitOf(sqlite, 1));
    told.times.waited(waitOf(sqlite, 2));
    told.times.waited(waitOf(folder, 3));
    told.times.refused(sqlite);

    // Act
    const { waits } = told.take();

    // Assert
    expect(waits.map(({ wait, refused }) => [wait.waitedMs, refused])).toStrictEqual([
      [1, false],
      [2, true],
      [3, false],
    ]);
  });
});

describe("when a lock's been waited for (slice-033d)", () => {
  it("is never, for one refused with no wait told", () => {
    // Arrange
    const { told } = locks();
    told.times.refused(folder);

    // Act
    const { waits } = told.take();

    // Assert
    expect([waits, told.waitingFrom()]).toStrictEqual([[], null]);
  });

  it("says since when a lock's waited for: from the first look at who has it, till that's over", () => {
    // Arrange
    const { told, pass } = locks();
    const before = told.waitingFrom();
    pass(10);
    told.looked();
    pass(200);
    told.looked();

    // Act
    const during = told.waitingFrom();
    told.times.waited(waitOf(folder, 210));

    // Assert
    expect([before, during, told.waitingFrom()]).toStrictEqual([null, 10, null]);
  });
});

describe("a look at who has a lock, after it's refused (slice-033d, cl-rp1/799#7)", () => {
  const seen = [
    {
      beside: sqlite,
      seenForMs: ms(1),
      holder: {
        process: pidSchema.parse(7),
        clanker: null,
        command: commandNameSchema.parse("label"),
        since: NOTED.since,
      },
    },
  ];

  it("is the refusal's own where nobody was seen, and the next wait counts from its first", () => {
    // Arrange
    const { told, pass } = locks();
    told.times.waited(waitOf(sqlite, 1));
    told.times.refused(sqlite);
    told.looked();
    const after = told.waitingFrom();
    pass(40);

    // Act
    told.looked();

    // Assert
    expect([after, told.waitingFrom()]).toStrictEqual([null, 40]);
  });

  it("is the next wait's where somebody was seen, since none's had after such a refusal", () => {
    // Arrange
    const { told, pass } = locks();
    told.times.waited({ ...waitOf(sqlite, 1), seen });
    told.times.refused(sqlite);
    pass(40);

    // Act
    told.looked();

    // Assert
    expect(told.waitingFrom()).toBe(40);
  });
});

describe("what a command's time went on (slice-033d)", () => {
  it("is each hold with the steps it met, and those in none", () => {
    // Arrange
    const { told, pass } = locks();
    pass(100);
    told.times.held(folder, ms(50));
    pass(100);
    told.times.held(folder, ms(50));
    const steps = [step("before", 0, 50), step("across", 40, 60), step("last", 160, 190)];

    // Act
    const { holds, outside } = wentOn(told.take(), steps, []);

    // Assert
    expect(holds.map((hold) => hold.steps.map((each) => each.step))).toStrictEqual([
      ["across"],
      ["last"],
    ]);
    expect(outside.map((each) => each.step)).toStrictEqual(["before"]);
  });

  it("takes a hold's waits for another lock from it, and only the part that was in it", () => {
    // Arrange
    const { told, pass } = locks();
    pass(100);
    told.times.waited(waitOf(sqlite, 80));
    pass(5);
    told.times.waited(waitOf(folder, 60));
    pass(5);
    told.times.held(folder, ms(60));

    // Act
    const { holds } = wentOn(told.take(), [], []);

    // Assert
    expect(holds).toMatchObject([{ ms: 60, waitedInsideMs: 50 }]);
  });
});
