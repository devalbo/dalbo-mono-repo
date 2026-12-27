import { shownWords } from "dalbo-brands";
import { fileTextSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { librariesWrong, namedIn } from "#src/workspace/shipped/libraries.ts";

/** The outside libraries a build asks for (slice-045d, Design 5). */

const DALBO = shownWords("dalbo");
const EVOLU = shownWords("@evolu/common");
const DRIZZLE = shownWords("drizzle-orm");
type Version = `${bigint}.${bigint}.${bigint}`;
const words = (each: readonly Parameters<typeof shownWords>[0][]) =>
  each.map((one) => shownWords(one));

/** Our packages: dalbo, a store it's built with that has a store's own package, and one that isn't in the build. */
const ours = (dalbos: Readonly<Record<PropertyKey, Version>>) =>
  namedIn(
    [
      { name: "dalbo", dependencies: { "dalbo-store": "workspace:*", ...dalbos } },
      { name: "dalbo-store", dependencies: { "dalbo-deeper": "workspace:*" } },
      { name: "dalbo-deeper", dependencies: { "@evolu/common": "8.30.0", dalbo: "workspace:*" } },
      { name: "dalbo-vitest-preset", dependencies: { "drizzle-orm": "0.0.1" } },
      { name: "dalbo-none" },
    ].map((each) => fileTextSchema.parse(JSON.stringify(each))),
  );

describe("the libraries a build asks for", () => {
  it("are right where dalbo names each at the version it's tested with", () => {
    // Arrange
    const named = ours({ "@evolu/common": "8.30.0", "drizzle-orm": "1.0.0" });

    // Act
    const wrong = librariesWrong([EVOLU, DRIZZLE], DALBO, named);

    // Assert
    expect(wrong).toBeNull();
  });

  it("are gone by their own names, a path within one too, and what Node brings is passed over", () => {
    // Arrange
    const asked = words([
      "node:fs",
      "drizzle-orm/node-sqlite",
      "drizzle-orm/sqlite-core",
      "@evolu/common/local-first",
      "zod",
    ]);

    // Act
    const wrong = librariesWrong(asked, DALBO, ours({ zod: "4.6.7" }));

    // Assert
    expect(wrong).toStrictEqual({ because: "library-not-named", libraries: [EVOLU, DRIZZLE] });
  });

  it("are each said where a package built in, however deep, has another version, and not one that isn't", () => {
    // Arrange
    const named = ours({ "@evolu/common": "8.29.0", "drizzle-orm": "1.0.0" });

    // Act
    const wrong = librariesWrong([EVOLU, DRIZZLE], DALBO, named);

    // Assert
    expect(wrong).toStrictEqual({
      because: "library-differs",
      libraries: ["@evolu/common: dalbo names 8.29.0, and dalbo-deeper 8.30.0"],
    });
  });
});
