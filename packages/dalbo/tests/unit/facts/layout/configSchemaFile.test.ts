import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CONFIG_JSON_SCHEMA, configJsonSchema } from "../../../../src/facts/layout/config.ts";

describe("the config's JSON Schema file (V40)", () => {
  it("is what the zod schema generates, whole: pnpm --filter dalbo schemas:generate", () => {
    // Arrange
    const file = readFileSync(join(import.meta.dirname, "../../../..", CONFIG_JSON_SCHEMA), "utf8");

    // Act, Assert
    expect(JSON.parse(file)).toEqual(configJsonSchema());
  });
});
