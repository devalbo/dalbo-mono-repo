import { type FolderPath, folderPathSchema, type RepoPath } from "dalbo-limits";
import { describe, expect, it } from "vitest";
import { type LintBucketed, offsetSchema } from "#src/codeSmells/bucket/bucket.contract.ts";
import { BUCKETED } from "#src/codeSmells/bucket/bucketed.ts";
import { lintParted } from "#src/codeSmells/bucket/parted.ts";
import { foundEvenSo } from "#src/codeSmells/bucket/secondRun.ts";
import { lintSiteSchema } from "#src/codeSmells/lintRatchet/lintRatchet.contract.ts";
import { printed } from "#tests/helpers/lintOutput.ts";
import { at, OTHER, STEPS } from "./laterScene.ts";

/** What's found, told apart, and oxlint's second run (src/codeSmells/bucket/{parted,secondRun}.ts). */

const ROOT: FolderPath = folderPathSchema.parse("/repo");
/** A capital's site, in one file. */
const site = (line: 1 | 2) =>
  lintSiteSchema.parse({
    rule: "eslint/new-cap",
    package: "packages/p",
    part: "tests",
    file: STEPS,
    line,
  });
const placed = (line: 1 | 2, ...offsets: readonly (0 | 9)[]) =>
  offsets.map((offset) => ({
    site: site(line),
    at: offsetSchema.parse(offset),
  }));

describe("lintParted", () => {
  it("tells two on one line apart by where each is", () => {
    // Act
    const { held, later } = lintParted(placed(1, 0, 9), placed(1, 9), BUCKETED);

    // Assert
    expect([held, later]).toStrictEqual([[site(1)], [site(1)]]);
  });

  it("holds all of a rule's that isn't for later", () => {
    // Act
    const { held, later } = lintParted(placed(1, 0), [], []);

    // Assert
    expect([held.length, later.length]).toStrictEqual([1, 0]);
  });

  it("throws where what's to let some by finds one more", () => {
    // Arrange
    const [plain, letBy] = [placed(1, 0), placed(2, 9)];

    // Act
    const parting = () => lintParted(plain, letBy, BUCKETED);

    // Assert
    expect(parting).toThrow(
      "eslint/new-cap finds more with what's to let some by, at packages/p/tests/one.steps.ts:2",
    );
  });
});

/** What the second run finds, given these files, where oxlint read one. */
const asked = (...files: readonly RepoPath[]) =>
  BUCKETED.filter(({ rule }: LintBucketed) => rule === "eslint/new-cap").map((bucketed) =>
    foundEvenSo(() => printed([at("eslint(new-cap)", STEPS, 1)], 1, 1), ROOT, {
      bucketed,
      options: [],
      files,
    }),
  );

describe("foundEvenSo", () => {
  it("runs nothing where the rule found nothing", () => {
    // Act
    const found = asked();

    // Assert
    expect(found).toStrictEqual([[]]);
  });

  it("throws where oxlint read a file fewer than it was given", () => {
    // Arrange
    const given = [STEPS, OTHER];

    // Act
    const reading = () => asked(...given);

    // Assert
    expect(reading).toThrow("oxlint read 1 files, and was given 2");
  });
});
