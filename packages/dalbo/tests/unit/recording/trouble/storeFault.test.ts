import { describe, expect, it } from "vitest";
import { writingSchema } from "#src/recording/trouble/storeFault.contract.ts";
import type { TroubleWritten } from "./reports.ts";

/** What a report may say of what came of the write (slice-033d2, Design 1). */

type FaultWritten = Extract<TroubleWritten, { readonly is: "store-fault" }>;
type Written = NonNullable<FaultWritten["writing"]>;

const ONE: Written = {
  rows: [{ type: "sliceState", many: 1 }],
  stores: [{ store: "sqlite", lacked: 1, has: "not-kept" }],
};

describe("what was being written", () => {
  it("is some rows, and each store once", () => {
    // Act, Assert
    expect(writingSchema.safeParse(ONE).success).toBe(true);
    expect(writingSchema.safeParse({ ...ONE, rows: [] }).success).toBe(false);
    expect(
      writingSchema.safeParse({ ...ONE, stores: [...ONE.stores, ...ONE.stores] }).success,
    ).toBe(false);
  });

  it.each([{ lacked: 2 }, { lacked: 0 }, { lacked: undefined }])(
    "is refused where a store says it was to be given $lacked of the one row",
    (more) => {
      // Act
      const read = writingSchema.safeParse({
        ...ONE,
        stores: ONE.stores.map((each) => ({ ...each, ...more })),
      });

      // Assert
      expect(read.success).toBe(false);
    },
  );
});
