import { VERSION_1 } from "dalbo-store-sqlite/shared-test";
import { describe, expect, it } from "vitest";
import { type ConfigRead, readConfig } from "#src/facts/layout/configRead.ts";
import { judge } from "#src/facts/layout/version.ts";
import type { Migration } from "dalbo-store-interface";
import { configOf, rawConfigOf, THIS_REPO } from "#tests/helpers/storeConfigs.ts";
import {
  claiming,
  configAs,
  idsOf,
  namesOf,
  PAIR,
  REPO,
  seenWith,
  SIXTH,
  versionOnes,
} from "./seen.ts";

/** Another repo's config, from this one's. */
const other = (data: ReturnType<typeof rawConfigOf>): ConfigRead =>
  readConfig(JSON.stringify({ ...data, repo: { id: "ffffffffffff", name: "other" } }));

describe("a folder not set up, or another repo's (Design 1)", () => {
  it("is not set up with no config, naming what's there, the relay and the lock not counted", () => {
    // Arrange
    const none: ConfigRead = { is: "none" };

    // Act, Assert
    expect(
      judge(seenWith({ config: none, sqlite: "absent", evolu: "absent" }), VERSION_1, REPO, PAIR),
    ).toStrictEqual({ is: "not-set-up", found: [] });
    expect(judge(seenWith({ config: none }), VERSION_1, REPO, PAIR)).toStrictEqual({
      is: "not-set-up",
      found: ["sqlite", "evolu"],
    });
    expect(judge(seenWith({ config: none, evolu: "absent" }), VERSION_1, REPO, PAIR)).toStrictEqual(
      {
        is: "not-set-up",
        found: ["sqlite"],
      },
    );
  });

  it("is another repo's when the config says so, before anything else (cl-rp1's J)", () => {
    // Act, Assert
    for (const config of [
      other(rawConfigOf("parity")),
      other({ ...rawConfigOf("parity"), format: 2 }),
      other({ ...rawConfigOf("parity"), extra: true }),
    ]) {
      expect(judge(seenWith({ config, sqlite: "absent" }), VERSION_1, REPO, PAIR)).toStrictEqual({
        is: "wrong-repo",
        holds: "ffffffffffff",
      });
      expect(judge(seenWith({ config }), VERSION_1, null, PAIR).is).not.toBe("wrong-repo");
    }
  });
});

describe("a folder's version, by what's in it (Design 1)", () => {
  it("is diverged by a newer dalbo's config, and refused in words by a mistake", () => {
    // Arrange
    const newer = readConfig(JSON.stringify({ ...rawConfigOf("parity"), format: 2 }));

    // Act, Assert
    expect(judge(seenWith({ config: newer }), VERSION_1, REPO, PAIR)).toStrictEqual({
      is: "diverged",
      unknown: { format: 2 },
    });
    expect(judge(seenWith({ config: readConfig("{") }), VERSION_1, REPO, PAIR)).toStrictEqual({
      is: "config-invalid",
      lines: ["the file: isn't JSON"],
    });
  });

  it("is missing or unlisted by what the folder holds", () => {
    // Act, Assert
    expect(judge(seenWith({ sqlite: "absent" }), VERSION_1, REPO, PAIR)).toStrictEqual({
      is: "missing",
      stores: ["sqlite"],
    });
    expect(
      judge(seenWith({ sqlite: "absent", evolu: "absent" }), VERSION_1, REPO, PAIR),
    ).toStrictEqual({
      is: "missing",
      stores: ["sqlite", "evolu"],
    });
    expect(
      judge(seenWith({ config: configAs("sqlite") }), VERSION_1, REPO, idsOf("sqlite")),
    ).toStrictEqual({
      is: "unlisted",
      stores: ["evolu"],
    });
  });
});

describe("a folder's version, by the stores a command opens (Design 1)", () => {
  it("judges the stores a command opens, and no other (Done when 9)", () => {
    // Arrange
    const sqliteGone = seenWith({ sqlite: "absent" });

    // Act, Assert
    expect(judge(sqliteGone, VERSION_1, REPO, idsOf("evolu"))).toStrictEqual({ is: "current" });
    expect(judge(seenWith({ evolu: "absent" }), VERSION_1, REPO, idsOf("sqlite"))).toStrictEqual({
      is: "current",
    });
    expect(judge(seenWith({ evolu: "absent" }), VERSION_1, REPO, PAIR)).toStrictEqual({
      is: "missing",
      stores: ["evolu"],
    });
  });
});

/** SQLite's config alone, its version `claim`. */
const alone = (claim: Migration) =>
  readConfig(JSON.stringify(configOf("sqlite", THIS_REPO, claim)));

describe("the worst of them, in order (V1)", () => {
  // each pair of neighbours: wrong repo, diverged, unlisted, older, missing, current
  const older = claiming(versionOnes("fourth"));
  it.each([
    ["diverged over unlisted", seenWith({ config: alone(SIXTH) }), "diverged"],
    ["unlisted over older", seenWith({ config: alone(versionOnes("fourth")) }), "unlisted"],
    ["older over missing", seenWith({ config: older, evolu: "absent" }), "older"],
    ["missing over current", seenWith({ evolu: "absent" }), "missing"],
  ])("%s", (_, folder, worst) => {
    // Act, Assert
    expect(judge(folder, VERSION_1, REPO, PAIR).is).toBe(worst);
  });

  it("says every store that's older together", () => {
    // Arrange
    const config = claiming(versionOnes("second"));
    const seen = seenWith({ config });

    // Act, Assert
    expect(judge(seen, VERSION_1, REPO, PAIR)).toStrictEqual({
      is: "older",
      why: [
        { why: "migrations", store: "sqlite", missing: namesOf(VERSION_1.slice(2)) },
        { why: "migrations", store: "evolu", missing: namesOf(VERSION_1.slice(2)) },
      ],
    });
  });
});
