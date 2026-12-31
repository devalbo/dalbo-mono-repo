import { type ShownWords, shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import {
  longestSchema,
  type Mostly,
  momentSchema,
  type StepDone,
  type Stretch,
} from "#src/recording/trouble/trouble.contract.ts";
import { watching } from "#src/recording/trouble/watch/watching.ts";
import { wentThrough } from "#src/recording/trouble/watch/cameTo.ts";
import { countersSince, workedOf } from "#src/recording/trouble/watch/worked.ts";
import { WORKED } from "#tests/unit/recording/trouble/reports.ts";
import { bench, type Ms, ms, only, RUN } from "./bench.ts";

/** Whether a command was at work or waiting (slice-033d3, Designs 2 and 3). */

const from = (at: Ms, to: Ms): Stretch => ({
  from: momentSchema.parse(at),
  to: momentSchema.parse(to),
});
const step = (kind: StepDone["kind"], stretch: Stretch): StepDone => ({
  ...stretch,
  kind,
  step: shownWords("git log"),
  inside: null,
  ended: true,
  through: null,
});
const WORKED_LITTLE = { ...WORKED, processorMs: ms(20) };
/** A command of 1,000 ms, what it waited for, and its processor time. */
interface Ran {
  readonly had: Ms;
  readonly waits?: readonly Stretch[];
  readonly steps?: readonly StepDone[];
}
const worked = ({ had, waits, steps }: Ran) =>
  workedOf(
    from(0, 1000),
    { waits: waits ?? [], steps: steps ?? [] },
    { ...WORKED, processorMs: ms(had) },
  );

describe("where most of a command's time went (slice-033d3)", () => {
  it.each<readonly [ShownWords, Ran, Mostly]>([
    [shownWords("busy throughout"), { had: 900 }, "at-work"],
    [shownWords("busy for half of it"), { had: 500 }, "at-work"],
    [shownWords("busy for less than half"), { had: 499 }, "kept-waiting"],
    [shownWords("more than one thread busy"), { had: 2400 }, "at-work"],
    [
      shownWords("git run for most of it"),
      { had: 20, steps: [step("program", from(100, 900))] },
      "program",
    ],
    [
      shownWords("git run for some, and half of its own time busy"),
      { had: 350, steps: [step("program", from(0, 300))] },
      "at-work",
    ],
    [
      shownWords("a store asked for most of it, which is its own time"),
      { had: 20, steps: [step("store", from(100, 900))] },
      "kept-waiting",
    ],
    [shownWords("a lock waited for"), { had: 20, waits: [from(0, 800)] }, "lock"],
    [
      shownWords("git and a lock, side by side"),
      { had: 20, waits: [from(0, 800)], steps: [step("program", from(0, 800))] },
      "lock",
    ],
    [
      shownWords("a lock for less than git"),
      { had: 20, waits: [from(0, 350)], steps: [step("program", from(350, 900))] },
      "program",
    ],
  ])("is said for one with %s", (_what, ran, mostly) => {
    // Act, Assert
    expect(worked(ran).mostly).toBe(mostly);
  });

  it("has the time in programs once, though two went side by side", () => {
    // Act
    const { inProgramsMs } = worked({
      had: 20,
      steps: [step("program", from(100, 400)), step("program", from(200, 500))],
    });

    // Assert
    expect(inProgramsMs).toBe(400);
  });
});

describe("the processor time of one command of several in a process (slice-033d3)", () => {
  it("is less what the process had had before it, and never below none", () => {
    // Act
    const [its, none] = [ms(300), ms(2000)].map((before) => countersSince(WORKED, before));

    // Assert
    expect([its?.processorMs, none?.processorMs]).toStrictEqual([900, 0]);
    expect(its?.mostMemoryMb).toBe(WORKED.mostMemoryMb);
  });
});

describe("a watched command's report (slice-033d3)", () => {
  it("says it was waiting for a lock that it hasn't got yet", () => {
    // Arrange
    const longest = longestSchema.parse({ is: "ms", ownMs: 100, holdMs: 50, why: "a test's" });

    // Act
    const went = wentThrough(
      from(0, 1000),
      { waits: [], holds: [], steps: [] },
      {
        limits: { longest, waitMs: ms(200) },
        waitingFrom: momentSchema.parse(400),
        counters: WORKED_LITTLE,
      },
    );

    // Assert
    expect(went.worked.mostly).toBe("lock");
  });
});

describe("the report of a command, by what it did itself (slice-033d3)", () => {
  it("says it was kept waiting, whatever the process did before it", async () => {
    // Arrange
    const at = bench({});
    at.works(5000);

    // Act
    await watching(at.ctx, RUN, () => {
      at.works(20);
      at.pass(1000);
      return Promise.resolve();
    });

    // Assert
    expect(only(at)?.worked).toStrictEqual({ ...WORKED, processorMs: 20 });
    expect(at.last.join("")).toContain(
      "; mostly kept waiting by the computer or the network, at work for 0.0 s of 1.0 s: /",
    );
  });

  it("isn't made for one that's well, which reads its counters as it begins and ends, and asks nothing else", async () => {
    // Arrange
    const at = bench({});
    const asked: ShownWords[] = [];
    const trouble = {
      ...at.ctx.trouble,
      computer: () => {
        asked.push(shownWords("the computer"));
        return at.ctx.trouble.computer();
      },
    };

    // Act
    await watching({ ...at.ctx, trouble }, RUN, () => Promise.resolve());

    // Assert
    expect(at.read).toHaveLength(2);
    expect([asked, at.last, at.files.size]).toStrictEqual([[], [], 0]);
  });
});
