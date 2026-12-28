import { describe, expect, it } from "vitest";
import { storeProblemSchema } from "dalbo-store-interface";
import { writingSchema } from "#src/recording/trouble/storeFault.contract.ts";
import { longestOf } from "#src/recording/trouble/watch/longestOf.ts";
import type { StoreFault } from "#src/recording/trouble/watch/troublePorts.ts";
import { watching } from "#src/recording/trouble/watch/watching.ts";
import { bench, only, RUN } from "./bench.ts";

/** What this dalbo always writes in a report, though an older one leaves it out (slice-033d2, Design 4). */

const NOT_TAKEN: Parameters<StoreFault>[0] = {
  code: "STORE_WRITE_FAILED",
  stores: ["sqlite"],
  problem: storeProblemSchema.parse({ is: "sqlite", number: 1811 }),
  row: null,
  where: { is: "database", of: null, making: false },
  writing: writingSchema.parse({
    rows: [{ type: "sliceAdded", many: 1 }],
    stores: [{ store: "sqlite", lacked: 1, has: "not-kept" }],
  }),
};

describe("a report of a store's fault (slice-033d2)", () => {
  it("has where it was, what came of the write, what's allowed and the whole in words, always", async () => {
    // Arrange
    const at = bench({});

    // Act
    await watching(at.ctx, RUN, ({ storeFault }) => {
      storeFault?.(NOT_TAKEN);
      return Promise.resolve("done");
    });

    // Assert
    const report = only(at);
    expect(report?.troubles.at(0)).toMatchObject({
      where: NOT_TAKEN.where,
      writing: NOT_TAKEN.writing,
    });
    expect(report?.allowed).toStrictEqual(longestOf(RUN.name));
    expect(report?.inWords).toMatch(
      /^sqlite: SQLite error 1811: a trigger refused the row; nothing was kept\. label took .*, and is allowed [\d.]+ s of its own/u,
    );
  });
});
