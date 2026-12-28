import { describe, expect, it } from "vitest";
import {
  inStoreSchema,
  whereSchema,
  writingSchema,
} from "#src/recording/trouble/storeFault.contract.ts";
import type { TroubleWritten } from "./reports.ts";

/** What a report may say of where a fault was, and what came of the write (slice-033d2, Design 1). */

type FaultWritten = Extract<TroubleWritten, { readonly is: "store-fault" }>;
type File = Parameters<typeof inStoreSchema.safeParse>[0];
type Written = NonNullable<FaultWritten["writing"]>;

const EVOLUS: File = "dalbo-db-evolu/dalbo-db-devalbo-mGM-VvyUlLUAt6uIUfmajw.db";
const ONE: Written = {
  rows: [{ type: "sliceState", many: 1 }],
  stores: [{ store: "sqlite", lacked: 1, has: "not-kept" }],
};

describe("a file, by its place in the store's folder", () => {
  it.each<File>(["store/slices.jsonl", "dalbo-db.sqlite", "store/a..b.jsonl"])("is %s", (file) => {
    // Act, Assert
    expect(inStoreSchema.safeParse(file).success).toBe(true);
  });

  it.each<File>([
    "/Users/someone/x.db",
    "~/x",
    String.raw`C:\x`,
    String.raw`\\there\x`,
    "../x",
    "store/../../x",
    String.raw`store\..\x`,
    EVOLUS,
  ])("is never %s", (file) => {
    // Act, Assert
    expect(inStoreSchema.safeParse(file).success).toBe(false);
    expect(whereSchema.safeParse({ is: "file", file }).success).toBe(false);
  });
});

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
