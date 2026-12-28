import type { shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { watching } from "#src/recording/trouble/watch/watching.ts";
import type { TroubleWritten } from "#tests/unit/recording/trouble/reports.ts";
import { type Bench, bench, only, RUN, SINCE } from "./bench.ts";

/** What a run that's wrong leaves, and what one that's well doesn't (slice-033d, Designs 3, 4 and 6). */

type Said = Parameters<typeof shownWords>[0];
const FILE = "/home/me/.local/share/dalbo/";

/** A `label` that did this, and what it left. */
const left = async (did: (at: Bench) => void): Promise<Bench> => {
  const at = bench({});
  await watching(at.ctx, RUN, () => {
    did(at);
    return Promise.resolve("done");
  });
  return at;
};

const nothing = (): void => {
  // a run that did nothing a lock or a clock would show
};

describe("a run that's well (slice-033d)", () => {
  it.each<readonly [Said, (at: Bench) => void]>([
    ["that did nothing", nothing],
    [
      "just inside every limit",
      ({ waited, held, pass }) => {
        pass(200);
        waited("folder", 200);
        pass(50);
        held("folder", 50);
        pass(49);
      },
    ],
    [
      "refused the pages' lock, which leaves them to the next",
      ({ pass, waited }) => {
        pass(200);
        waited("pages", 200, "refused");
      },
    ],
  ])("%s leaves nothing, and says nothing", async (_what, did) => {
    // Act
    const { files, last, fake } = await left(did);

    // Assert
    expect(files.size).toBe(0);
    expect(last).toStrictEqual([]);
    expect(fake.printedError).toStrictEqual([]);
  });
});

/** What a run did, and the one trouble that is. */
const WRONG: readonly (readonly [Said, (at: Bench) => void, TroubleWritten])[] = [
  [
    "refused a lock",
    ({ waited }) => {
      waited("folder", 90, "refused");
    },
    { is: "lock-refused", lock: "folder" },
  ],
  [
    "had a lock after a long wait, the pages' too",
    ({ waited }) => {
      waited("pages", 201);
    },
    { is: "waited-long", lock: "pages", ms: 201 },
  ],
  [
    "held one for long",
    ({ held }) => {
      held("sqlite", 51);
    },
    { is: "held-too-long", lock: "sqlite", ms: 51, since: SINCE },
  ],
  [
    "held one for long, less what it waited in it for another",
    ({ pass, waited, held }) => {
      pass(40);
      waited("sqlite", 40);
      pass(60);
      held("folder", 100);
    },
    { is: "held-too-long", lock: "folder", ms: 60, since: SINCE },
  ],
  [
    "took as long as it may of its own",
    ({ pass, waited }) => {
      pass(150);
      waited("folder", 150);
      pass(100);
    },
    { is: "too-slow", ownMs: 100 },
  ],
];

describe("a run that's wrong (slice-033d)", () => {
  it.each(WRONG)("that %s says so, and nothing else", async (_what, did, trouble) => {
    // Act
    const at = await left(did);

    // Assert
    expect(only(at)?.troubles).toStrictEqual([trouble]);
    expect(at.last).toHaveLength(1);
  });
});

describe("a run's report (slice-033d)", () => {
  it("isn't blamed for a hold that was another's to wait for", async () => {
    // Act
    const { files } = await left(({ pass, waited, held }) => {
      pass(60);
      waited("sqlite", 60);
      pass(40);
      held("folder", 100);
    });

    // Assert
    expect(files.size).toBe(0);
  });

  it("has all that was wrong in one report, its last line naming the file", async () => {
    // Act
    const at = await left(({ pass, waited, held }) => {
      pass(300);
      waited("folder", 300);
      pass(120);
      held("folder", 120);
    });

    // Assert
    const [file] = at.files.keys();
    expect(only(at)?.troubles.map(({ is }) => is)).toStrictEqual([
      "waited-long",
      "held-too-long",
      "too-slow",
    ]);
    expect(at.last).toStrictEqual([expect.stringMatching(/^dalbo: trouble: label: .*\/1\.json$/u)]);
    expect(file).toContain(FILE);
    expect(file).toMatch(/\/trouble\/1\.json$/u);
  });
});

describe("what a report says beside its troubles (slice-033d)", () => {
  it("says whose it was, how long it took, and what it waited and held", async () => {
    // Act
    const at = await left(({ pass, waited, held }) => {
      pass(300);
      waited("folder", 300);
      pass(20);
      held("folder", 20);
    });

    // Assert
    expect(only(at)).toMatchObject({
      at: "2026-12-28T04:00:00.320Z",
      process: 4712,
      clanker: "cl-vk7",
      command: "label",
      ended: true,
      tookMs: 320,
      waits: [{ lock: "folder", waitedMs: 300 }],
      holds: [{ lock: "folder", ms: 20, inNoStepMs: 20 }],
      computer: { cores: 14, diskWriteMs: null },
    });
  });
});
