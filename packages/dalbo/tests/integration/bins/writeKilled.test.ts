import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import type { FilePath } from "dalbo-facts";
import { describe, expect, it, vi } from "vitest";
import {
  adding,
  killed,
  type KillPoint,
  noted,
  ofSlices,
  type StoreSet,
  storeWith,
} from "#tests/helpers/git/partway/killedWrites.ts";
import { relayForTests } from "#tests/helpers/realDalbo.ts";

/**
 * A real `slice add`, killed at a moment that's reached every time, and what the next command makes of it (slice-062g, Designs 3, 5 and
 * 10). Which moments: a sweep of all 65 by hand, 2026-12-30, had these ends and no other.
 */

// Each case starts some eight dalbos.
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const viaRelay = relayForTests();
const notesLeft = (store: FilePath) =>
  existsSync(join(store, "unfinished")) ? readdirSync(join(store, "unfinished")) : [];

describe("a slice add killed partway through its write", () => {
  it.each<readonly [StoreSet, KillPoint]>([
    ["trio", "noted"],
    ["trio", "in-the-first"],
    ["trio", "in-all-but-one"],
    ["trio", "in-all"],
    ["parity", "noted"],
    ["parity", "in-all-but-one"],
    ["parity", "in-all"],
  ])("on the %s, %s: is in every store after the next, or in none", async (set, at) => {
    // Arrange
    const store = await storeWith(set, viaRelay());
    await killed(store, at, adding("second"));

    // Act
    const next = await store.run("cl-b", ...adding("third"));

    // Assert
    expect(next).toMatchObject({ code: 0 });
    await expect(ofSlices(store)).resolves.toStrictEqual(noted(set, at));
    expect(notesLeft(store.folder)).toStrictEqual([]);
  });

  it("is told to its author once, by what it was", async () => {
    // Arrange
    const store = await storeWith("trio", viaRelay());
    await killed(store, "in-all-but-one", adding("second"));

    // Act
    const next = await store.run("cl-b", ...adding("third"));
    const later = await store.run("cl-b", ...adding("fourth"));

    // Assert
    expect(next.stderr).toMatch(
      /^dalbo: your slice add of \d\d:\d\d is in every store: sliceAdded /u,
    );
    expect(later.stderr).toBe("");
  });
});

describe("a command killed as it finishes another's write", () => {
  it("leaves it to the one after, which finishes it", async () => {
    // Arrange
    const store = await storeWith("trio", viaRelay());
    await killed(store, "in-the-first", adding("second"));
    await killed(store, "finishing-another", adding("third"));

    // Act
    const last = await store.run("cl-b", ...adding("fourth"));

    // Assert
    expect(last).toMatchObject({ code: 0 });
    // Killed before its own write was begun: `third` is nowhere.
    await expect(ofSlices(store)).resolves.toStrictEqual(
      Array.from({ length: 3 }, () => "first second fourth"),
    );
    expect(notesLeft(store.folder)).toStrictEqual([]);
  });
});

describe("two at once, after one was killed", () => {
  it("both write, each with a number of its own, and the killed one's is finished", async () => {
    // Arrange
    const store = await storeWith("trio", viaRelay());
    await killed(store, "in-all-but-one", adding("second"));

    // Act
    const both = await Promise.all([
      store.run("cl-b", ...adding("third")),
      store.run("cl-b", ...adding("fourth")),
    ]);

    // Assert
    expect(both).toMatchObject([{ code: 0 }, { code: 0 }]);
    const said = both
      .map(({ stdout }) => stdout)
      .toSorted((one, other) => one.localeCompare(other));
    expect(said.join("")).toMatch(/slice-003 added.*\n.*slice-004 added/u);
    await expect(ofSlices(store)).resolves.toStrictEqual(
      Array.from({ length: 3 }, () => "first second third fourth"),
    );
  });
});

describe("a command killed as it was still to have the lock", () => {
  it("isn't in `usage --trouble`, since it held up nobody", async () => {
    // Arrange
    const store = await storeWith("trio", viaRelay());
    await killed(store, "before-its-lock", adding("second"));
    await store.run("cl-b", ...adding("third"));

    // Act
    const { code, stdout } = await store.run("cl-b", "usage", "--trouble");

    // Assert
    expect(code).toBe(0);
    expect(stdout).not.toContain("killed");
  });
});

describe("a killed command, in `usage --trouble`", () => {
  it.each<KillPoint>(["in-all-but-one", "in-its-pages"])(
    "killed %s: is there once, under its own command",
    async (at) => {
      // Arrange
      const store = await storeWith("trio", viaRelay());
      await killed(store, at, adding("second"));
      await store.run("cl-b", ...adding("third"));

      // Act
      const { stdout } = await store.run("cl-b", "usage", "--trouble");

      // Assert
      expect(stdout.match(/^.*killed.*slice add\s+1\b.*$/gmu)).toHaveLength(1);
    },
  );
});
