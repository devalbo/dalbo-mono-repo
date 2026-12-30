import { describe, expect, it } from "vitest";
import {
  limitOverrides,
  limitRules,
  packageFolderSchema,
  sharedLimitRules,
} from "#src/lint/limitRules.ts";
import { LIMITS, overridesOf } from "#src/limitsApproved/limits.ts";

/** The lint's limit rules, shared and each package's own (src/lint/limitRules.ts; slice-017, Design 2). */

const folder = packageFolderSchema.parse("packages/long");

describe("the lint's limit rules", () => {
  it("set a file's and a function's lines from the limits, every other option at oxlint's default", () => {
    // Act, Assert
    expect(limitRules({ ...LIMITS, fileLines: 400, functionLines: 60 })).toStrictEqual({
      "max-lines": ["error", { max: 400, skipBlankLines: false, skipComments: false }],
      "max-lines-per-function": [
        "error",
        { max: 60, skipBlankLines: false, skipComments: false, IIFEs: false },
      ],
    });
  });

  it("are the style guide's when shared", () => {
    // Act, Assert
    expect(sharedLimitRules()).toStrictEqual(limitRules(LIMITS));
  });
});

describe("each package's limit rules", () => {
  it("are a block for the files of a package with limits of its own", () => {
    // Arrange
    const overrides = overridesOf({ limits: { functionLines: { most: 40, why: "kept short" } } });

    // Act, Assert
    expect(limitOverrides([{ folder, overrides }])).toStrictEqual([
      { files: ["packages/long/**"], rules: limitRules({ ...LIMITS, functionLines: 40 }) },
    ]);
  });

  it("are none for a package with none of its own", () => {
    // Act, Assert
    expect(limitOverrides([{ folder, overrides: {} }])).toStrictEqual([]);
  });
});
