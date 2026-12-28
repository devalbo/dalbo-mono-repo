import { describe, expect, it } from "vitest";
import { shownWords } from "dalbo-brands";
import { repoPathSchema } from "dalbo-limits";
import { reachedBy } from "#src/imports/reachedBy.ts";

const reached = (
  from: Parameters<typeof repoPathSchema.parse>[0],
  source: Parameters<typeof shownWords>[0],
) => reachedBy(repoPathSchema.parse(from), shownWords(source));

describe("the file an import reaches", () => {
  it.each([
    ["../b.ts", "packages/a/src/b.ts"],
    ["./more/b.ts", "packages/a/src/deep/more/b.ts"],
    ["#src/b.ts", "packages/a/src/b.ts"],
    ["#shared-test/b.ts", "packages/a/shared-test/b.ts"],
  ])("is one in its package, by a dot and by name: %s", (source, file) => {
    // Act
    const found = reached("packages/a/src/deep/x.ts", source);

    // Assert
    expect(found).toBe(file);
  });

  it.each(["zod", "node:fs", "#other/b.ts", "../../../b/src/b.ts"])(
    "is none where it's not in its package: %s",
    (source) => {
      // Act
      const found = reached("packages/a/src/deep/x.ts", source);

      // Assert
      expect(found).toBeNull();
    },
  );

  it("is none by a name, from a file in no package", () => {
    // Act
    const found = reached("oxlint.config.ts", "#src/b.ts");

    // Assert
    expect(found).toBeNull();
  });

  it("is one of the root's own, from a file in no package", () => {
    // Act
    const found = reached("oxlint.config.ts", "./packages/a/src/b.ts");

    // Assert
    expect(found).toBe("packages/a/src/b.ts");
  });
});
