import { type ShownWords, shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { resetEndedSchema, usualTimesSchema } from "#src/reset/reset.contract.ts";
import { resetLines } from "#src/reset/said.ts";

/** What `pnpm workers:reset` says of each way it can end (slice-031h6). */

type Given = z.input<typeof resetEndedSchema>;
const ASIDE = "put-aside/2026-12-28T17-40-12Z";
const RIGHT: Extract<Given, { readonly is: "put-right" }> = {
  is: "put-right",
  was: { is: "nothing-found" },
  aside: ASIDE,
  format: 1,
  usualTimes: "not-known-here",
};
const FIRST = {
  pid: 85_528,
  quietForSeconds: 4,
  stuck: false,
  who: "cl-ops1",
  what: "cl-ops1's check: dalbo, scenarios",
};
const running = (given: Readonly<Extract<Given, { readonly is: "refused" }>["running"][number]>) =>
  resetLines(resetEndedSchema.parse({ is: "refused", running: [given] })).slice(1);

describe("put right", () => {
  it("says what was wrong, where the old one is, and what's learnt again", () => {
    // Act
    const lines = resetLines(
      resetEndedSchema.parse({
        ...RIGHT,
        was: { is: "not-readable", said: "shared.sqlite has a row in suites that can't be read" },
      }),
    );

    // Assert
    expect(lines).toStrictEqual([
      "workers:reset: shared.sqlite has a row in suites that can't be read",
      "workers:reset: put right, at format 1. The old one is in ~/.dalbo/machine/put-aside/2026-12-28T17-40-12Z",
      "workers:reset: how long suites usually take isn't known to this dalbo, so it's learnt again",
    ]);
  });

  it("says so where nothing was wrong, or SQLite couldn't use it", () => {
    // Act
    const [[well], [junk]] = [
      resetLines(resetEndedSchema.parse(RIGHT)),
      resetLines(
        resetEndedSchema.parse({
          ...RIGHT,
          was: { is: "not-sqlite", said: "file is not a database" },
        }),
      ),
    ];

    // Assert
    expect(well).toBe(
      "workers:reset: nothing wrong was found in shared.sqlite, and it's made again all the same",
    );
    expect(junk).toBe("workers:reset: shared.sqlite isn't whole: file is not a database");
  });
});

describe("the usual times", () => {
  it("are said by how each came through, in words of its own", () => {
    // Act
    const last = usualTimesSchema.options.map((usualTimes) =>
      resetLines(resetEndedSchema.parse({ ...RIGHT, usualTimes })).at(-1),
    );

    // Assert
    expect(last).toStrictEqual([
      "workers:reset: how long suites usually take is copied from the old one",
      "workers:reset: the old one had nothing of how long suites usually take",
      "workers:reset: how long suites usually take couldn't be read, so it's learnt again",
      "workers:reset: how long suites usually take isn't known to this dalbo, so it's learnt again",
    ]);
  });
});

describe("refused", () => {
  it("names each, in columns, and what to do of it", () => {
    // Act
    const lines = resetLines(
      resetEndedSchema.parse({
        is: "refused",
        running: [FIRST, { pid: 853, quietForSeconds: 360, stuck: true, who: null, what: null }],
      }),
    );

    // Assert
    expect(lines).toStrictEqual([
      "workers:reset: not while these are running",
      "  process 85528  cl-ops1's check: dalbo, scenarios  last sign of life 4 seconds ago: wait for it, or have cl-ops1 end it",
      "  process 853    not known whose                    nothing for 6 minutes: if this computer has just been asleep, run this again in a minute; if not, ask devalbo to end it: kill -9 853",
    ]);
  });

  it.each([
    [
      { quietForSeconds: 1, who: null },
      "last sign of life 1 second ago: wait for it, or have whoever started it end it",
    ],
    [{ quietForSeconds: 119 }, "last sign of life 119 seconds ago"],
    [
      { quietForSeconds: 120, stuck: true },
      "nothing for 2 minutes: if this computer has just been asleep, run this again in a minute; if not, ask devalbo to end it",
    ],
    [
      { quietForSeconds: null, stuck: null },
      "whether it's running can't be told: ask devalbo to end it: kill -9 85528",
    ],
  ])("says how long it's been quiet: %o", (given, words) => {
    // Act
    const [line] = running({ ...FIRST, ...given });

    // Assert
    expect(line).toContain(`  ${words}`);
  });
});

describe("nothing done", () => {
  it.each<readonly [Given, ShownWords]>([
    [
      { is: "needs-newer", format: 3 },
      shownWords(
        "workers:reset: shared.sqlite needs a dalbo that knows format 3, and this one knows 1: merge main here, and run it again. Nothing was changed",
      ),
    ],
    [
      { is: "record-busy", aside: null },
      shownWords(
        "workers:reset: another process has had shared.sqlite for as long as this waits. Nothing was changed: run it again",
      ),
    ],
    [
      { is: "record-busy", aside: ASIDE },
      shownWords(
        "workers:reset: shared.sqlite is empty now, and another process holds it still, so no suite starts till this is run again, once that one has ended. What it held is in ~/.dalbo/machine/put-aside/2026-12-28T17-40-12Z",
      ),
    ],
    [
      { is: "another-did" },
      shownWords("workers:reset: another reset has just put it right, so this one did nothing"),
    ],
  ])("says why, and what to do: %o", (given, line) => {
    // Act
    const lines = resetLines(resetEndedSchema.parse(given));

    // Assert
    expect(lines).toStrictEqual([line]);
  });
});
