import { describe, expect, it } from "vitest";
import { sliceIdSchema } from "dalbo-facts";
import { landingOf } from "#src/facts/landing/landing.ts";
import type { KeptOfSlice } from "#src/facts/landing/landing.contract.ts";
import { NOT_A_PURPOSE, PARENT, STARTED } from "./asked.ts";

/** A purpose subslice never lands by itself: the landing rule sends whoever asks to the slice it's of (slice-059, Design 3). */

const PURPOSES = ["implementation", "verification", "reconciliation"];
const STATES: readonly KeptOfSlice["state"][] = [
  null,
  "planned",
  "backlog",
  "building",
  "landed-on-parent",
  "landed-on-main",
  "dropped",
];

describe("a purpose subslice", () => {
  it.each(PURPOSES)("is its slice's %s, whatever's said of it, and nothing more is asked", (of) => {
    // Arrange
    const slice = sliceIdSchema.parse(`${PARENT}.${of}`);

    // Act
    const found = STATES.map((state) =>
      landingOf({ slice, state, started: STARTED }, "own-work", { slice: PARENT, landing: null }),
    );

    // Assert
    const by = [{ asked: "is-it-a-purpose", got: "yes" }];
    expect(found).toStrictEqual(STATES.map(() => ({ landing: { is: "purpose", of: PARENT }, by })));
  });

  it("isn't what a slice under one is, which has a plan and lands as any does", () => {
    // Arrange
    const slice = sliceIdSchema.parse(`${PARENT}.verification.a`);

    // Act
    const { landing, by } = landingOf({ slice, state: "building", started: STARTED }, "own-work", {
      slice: sliceIdSchema.parse(`${PARENT}.verification`),
      landing: { is: "purpose", of: PARENT },
    });

    // Assert
    expect(landing).toStrictEqual({ is: "being-built", branch: STARTED.branch });
    expect(by[0]).toStrictEqual(NOT_A_PURPOSE);
  });
});
