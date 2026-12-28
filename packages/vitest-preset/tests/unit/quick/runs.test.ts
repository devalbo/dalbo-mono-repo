import { describe, expect, it } from "vitest";
import { z } from "zod";
import { fileTextSchema, packageNameSchema } from "../../../src/quick/quick.contract.ts";
import {
  contractSumSchema,
  packageChanges,
  quickRunKeptSchema,
  runsIn,
  tookBefore,
} from "../../../src/quick/runs.ts";

/** What the runs before say of this one (slice-031g). */

const named = (...names: readonly unknown[]) => names.map((name) => packageNameSchema.parse(name));
const fileOf = (words: unknown) => fileTextSchema.parse(words);
const sumsSchema = z.record(packageNameSchema, contractSumSchema);
const kept = (over: object = {}) =>
  quickRunKeptSchema.parse({
    at: "2026-12-24T00:00:00.000Z",
    packages: ["dalbo-facts"],
    right: true,
    took: 15,
    load: 3,
    cached: [],
    sums: { "dalbo-facts": "one" },
    ...over,
  });

describe("the runs kept", () => {
  it("are each line that can be read", () => {
    // Arrange
    const whole = JSON.stringify(kept());

    // Act, Assert
    expect(runsIn(fileOf(`${whole}\n{"at":\n{}\n${whole}\n`))).toEqual([kept(), kept()]);
    expect(runsIn(fileOf(""))).toEqual([]);
  });

  it("give the times of the last twelve of the same packages that went right", () => {
    // Arrange
    const runs = [
      ...Array.from({ length: 13 }, (_none, took) => kept({ took })),
      kept({ took: 90, right: false }),
      kept({ took: 91, packages: ["dalbo"] }),
      kept({ took: 92, packages: ["dalbo", "dalbo-facts"] }),
    ];

    // Act, Assert
    expect(tookBefore(runs, named("dalbo-facts"))).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(tookBefore(runs, named("dalbo-facts", "dalbo"))).toEqual([92]);
  });
});

const whatOf = (now: object, ...runs: Parameters<typeof kept>[0][]) =>
  packageChanges(named("dalbo-facts"), {
    usedBy: () => named("dalbo"),
    now: sumsSchema.parse(now),
    runs: runs.map((run) => kept(run)),
  });

describe("a changed package", () => {
  const CONTRACT = [{ package: "dalbo-facts", what: "contract", usedBy: ["dalbo"] }];

  it("has changed inside alone where its contract is the last right run's", () => {
    // Arrange
    const failed = { right: false, sums: { "dalbo-facts": "two" } };

    // Act, Assert
    expect(whatOf({ "dalbo-facts": "one" }, {}, failed)).toEqual([
      { package: "dalbo-facts", what: "internals-only", usedBy: ["dalbo"] },
    ]);
  });

  it("has a changed contract where it differs, or there was none, or it has none", () => {
    // Act, Assert
    expect(whatOf({ "dalbo-facts": "two" }, {})).toEqual(CONTRACT);
    expect(whatOf({ "dalbo-facts": "one" })).toEqual(CONTRACT);
    expect(whatOf({}, {})).toEqual(CONTRACT);
  });
});
