import type { HeldStore, STORE_FILES } from "dalbo-facts";
import { namedInBoth, type StoreNamed, storeNamed } from "dalbo-store-interface";
import { describe, expect, expectTypeOf, it } from "vitest";

/** A store as a command is given it: shown, and never decided by (slice-062e, Design 6). */

describe("a store's name, to be shown", () => {
  it("is found in another list by what it shows, since two read apart are never the same", () => {
    // Arrange
    const [named, others] = [storeNamed("sqlite"), [storeNamed("evolu"), storeNamed("sqlite")]];

    // Act, Assert
    expect(namedInBoth([named], others)).toStrictEqual([named]);
    expect(namedInBoth([named], [storeNamed("evolu")])).toStrictEqual([]);
  });
});

/** The compiler is the assertion: each fails the typecheck once a name could be used so. */
describe("a store's name, decided by", () => {
  it("is no word, so none is compared with it by ===, or is a switch's case", () => {
    // Assert
    expectTypeOf<Extract<StoreNamed, PropertyKey>>().toBeNever();
    expectTypeOf<Extract<HeldStore, StoreNamed>>().toBeNever();
  });

  it("is in no list of words, and reads no table by store", () => {
    // Assert
    expectTypeOf<StoreNamed>().not.toExtend<Parameters<HeldStore[]["includes"]>[0]>();
    expectTypeOf<StoreNamed>().not.toExtend<keyof typeof STORE_FILES>();
  });
});
