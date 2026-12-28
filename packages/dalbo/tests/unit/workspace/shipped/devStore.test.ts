import { filePathSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { devEnv, devLine } from "#src/workspace/shipped/devStore.ts";

/** `pnpm dalbo:dev`'s store, and no other (slice-045d, Design 10). */

const STORE = filePathSchema.parse("/code/tree/packages/dalbo/dist/dev");

describe("the dev version's store", () => {
  it("names the dev store in place of every store the shell names, and leaves the rest", () => {
    // Arrange
    const shell = {
      HOME: "/home",
      DALBO_STORE: "trio",
      DALBO_STORE_DIR: "/shared",
      TEST_DALBO_STORE_DIR: "/test",
    };

    // Act
    const env = devEnv(shell, STORE);

    // Assert
    expect(env).toStrictEqual({ HOME: "/home", DALBO_STORE_DIR: STORE });
  });

  it("says which source and which store, in a line", () => {
    // Act, Assert
    expect(devLine(STORE)).toBe(`dev: this folder's source, on its own store, ${STORE}`);
  });
});
