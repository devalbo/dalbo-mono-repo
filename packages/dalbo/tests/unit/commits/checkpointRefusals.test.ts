import { formatMessage } from "@optique/core/message";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { changedFileSchema } from "../../../src/commits/checkpoint.contract.ts";
import { namesSaid } from "../../../src/commits/checkpointRefusals.ts";

/** slice-033b: a refusal's list of files, each on one line, ten at most. */

const said = (...names: readonly z.input<typeof changedFileSchema>[]) =>
  formatMessage(namesSaid(names.map((name) => changedFileSchema.parse(name))), { quotes: false });

describe("the files a refusal names", () => {
  it("are ten, then how many more", () => {
    // Arrange
    const names = Array.from({ length: 12 }, (_, at) => `f${String(at)}`);

    // Act, Assert
    expect(said(...names.slice(0, 10))).toBe("f0, f1, f2, f3, f4, f5, f6, f7, f8, f9");
    expect(said(...names)).toBe("f0, f1, f2, f3, f4, f5, f6, f7, f8, f9 and 2 more");
  });

  it("have each control character, U+2028 and U+2029 by its number", () => {
    // Act, Assert
    expect(said("a\nb", "c\u2028d", "e\u2029f", "g\u0085h", "é i")).toBe(
      String.raw`a\u000ab, c\u2028d, e\u2029f, g\u0085h, é i`,
    );
  });
});
