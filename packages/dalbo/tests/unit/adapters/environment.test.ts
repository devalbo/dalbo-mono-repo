import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { environmentFrom } from "#src/adapters/node.ts";
import { troubleLimitOf } from "#src/adapters/node/testOnly.ts";
import { envValueSchema } from "#src/adapters/ports.ts";

/** What dalbo reads of its environment (`environmentFrom`), out of `node.test.ts` as it grew. */

/** dalbo's package folder, found from this test's own place: three up from `tests/unit/adapters`. */
const DALBO_FOLDER = fileURLToPath(new URL("../../..", import.meta.url)).replace(/\/$/u, "");

describe("environmentFrom", () => {
  it("reads home, the store overrides, DALBO_AUTHOR, DALBO_STORE, DALBO_MACHINE and DALBO_CLANKER", () => {
    // Act, Assert
    expect(
      environmentFrom({
        HOME: "/home/me",
        DALBO_STORE_DIR: "/shared",
        TEST_DALBO_STORE_DIR: "/test",
        DALBO_AUTHOR: "cl-vk7",
        DALBO_STORE: "sqlite",
        DALBO_MACHINE: "the desk",
        DALBO_CLANKER: "cl-vk7",
      }),
    ).toStrictEqual({
      home: "/home/me",
      dalboFolder: DALBO_FOLDER,
      storeDir: "/shared",
      testStoreDir: "/test",
      testNow: null,
      node: process.versions.node,
      author: "cl-vk7",
      store: "sqlite",
      machine: "the desk",
      clanker: "cl-vk7",
    });
  });
});

describe("environmentFrom, unset and empty", () => {
  it("takes an unset or empty override as none", () => {
    // Act, Assert
    expect(
      environmentFrom({
        HOME: "/home/me",
        DALBO_STORE_DIR: "",
        DALBO_AUTHOR: "",
        DALBO_CLANKER: "",
      }),
    ).toStrictEqual({
      home: "/home/me",
      dalboFolder: DALBO_FOLDER,
      storeDir: null,
      testStoreDir: null,
      testNow: null,
      node: process.versions.node,
      author: null,
      store: null,
      machine: null,
      clanker: null,
    });
  });

  it("throws without a home", () => {
    // Act, Assert
    expect(() => environmentFrom({})).toThrow("dalbo: HOME is not set");
    expect(() => environmentFrom({ HOME: "" })).toThrow("dalbo: HOME is not set");
  });
});

describe("environmentFrom, TEST_DALBO_NOW (slice-003a3, Design 11)", () => {
  it("reads TEST_DALBO_NOW under TEST_DALBO_STORE_DIR alone, and refuses one that isn't a time", () => {
    // Arrange
    const now = "2026-12-14T23:59:59.999Z";

    // Act, Assert
    expect(
      environmentFrom({ HOME: "/h", TEST_DALBO_STORE_DIR: "/t", TEST_DALBO_NOW: now }).testNow,
    ).toBe(now);
    expect(environmentFrom({ HOME: "/h", TEST_DALBO_NOW: now }).testNow).toBeNull();
    expect(() =>
      environmentFrom({ HOME: "/h", TEST_DALBO_STORE_DIR: "/t", TEST_DALBO_NOW: "tomorrow" }),
    ).toThrow("dalbo: TEST_DALBO_NOW is not a time, as 2026-12-14T09:30:00.000Z: tomorrow");
  });
});

const limitOf = (raw: z.input<typeof envValueSchema> | null) =>
  troubleLimitOf(envValueSchema.nullable().parse(raw));

describe("TEST_DALBO_TROUBLE_MS, the one limit a test gives (slice-033d, Design 8)", () => {
  it("is none unset, a whole number of ms, and refused as anything else", () => {
    // Act, Assert
    expect([limitOf(null), limitOf("5")]).toStrictEqual([null, 5]);
    expect(() => limitOf("soon")).toThrow(
      "dalbo: TEST_DALBO_TROUBLE_MS is not a whole number of ms, as 5: soon",
    );
  });
});
