import { shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { type RowAt, rowAt, RowRefusedError, rowRefusedIn } from "#src/basics/rowRefused.ts";
import { timestampSchema } from "#src/kinds/brands.ts";
import { agentSchema } from "#src/sliceSchema.ts";

/** Which row a store wouldn't take, so that one an older run left isn't put down to this one (slice-033d, Design 3). */

const AT = timestampSchema.parse("2026-12-27T04:00:00.000Z");
const AUTHOR = agentSchema.parse("cl-rp1");
const ROW: RowAt = { type: shownWords("sliceAdded"), author: AUTHOR, at: AT, dalbo: null };
const DALBO = "a".repeat(40);

describe("which row it is (slice-033d)", () => {
  it.each([
    ["its kind, whose, when, and which dalbo's", { dalboVersion: DALBO }, DALBO],
    ["no dalbo, where the row keeps none", {}, null],
  ])("is %s, and none of its words", (_what, more, dalbo) => {
    // Act
    const row = rowAt({ type: "sliceAdded", atTime: AT, sliceName: "secret", ...more }, AUTHOR);

    // Assert
    expect(row).toStrictEqual({ ...ROW, dalbo });
  });

  it("is none for one with no time, as a wrong one may have", () => {
    // Act, Assert
    expect(rowAt({ type: "sliceAdded" }, AUTHOR)).toBeNull();
  });
});

describe("the row something was thrown over (slice-033d)", () => {
  const refused = new RowRefusedError("it isn't one", ROW);

  it("is the row's own error's, or that of what caused it, however far down", () => {
    // Arrange
    const twice = new Error("outer", { cause: new Error("inner", { cause: refused }) });

    // Act, Assert
    expect([refused, twice].map((thrown) => rowRefusedIn(thrown))).toStrictEqual([ROW, ROW]);
  });

  it("is none where it was over none", () => {
    // Act, Assert
    expect(rowRefusedIn(new Error("disk full", { cause: "stopped" }))).toBeNull();
    expect(rowRefusedIn(new RowRefusedError("no time", null))).toBeNull();
  });
});
