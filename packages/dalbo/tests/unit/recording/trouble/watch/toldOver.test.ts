import { filePathSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { toldLast } from "#src/recording/trouble/watch/telling.ts";
import { reportWith, WORKED } from "#tests/unit/recording/trouble/reports.ts";
import { bench, only, RUN } from "./bench.ts";

/** A report written over as its command ends (slice-033d2, Design 3). */

const FILE = filePathSchema.parse("/stores/trouble/1.json");

describe("a report written over, nothing more wrong with the whole", () => {
  it("has what it was told of early in its words, as it has it in its troubles", async () => {
    // Arrange
    const at = bench({});
    const { cwd, name } = RUN;
    const early = reportWith({ ended: false });
    const went = { ...early, worked: WORKED, troubles: [] };

    // Act
    await toldLast({ ctx: at.ctx, ports: at.ctx.trouble, cwd, command: name }, went, {
      ended: true,
      more: [],
      early: { report: early, kept: { is: "kept", file: FILE } },
    });

    // Assert
    const report = only(at);
    expect(report?.troubles).toStrictEqual(early.troubles);
    expect(report?.inWords).toMatch(/^refused the folder lock\. label took /u);
  });
});
