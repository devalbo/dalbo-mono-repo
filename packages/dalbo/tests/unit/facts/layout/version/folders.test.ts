import { describe, expect, it } from "vitest";
import { type ConfigRead, readConfig } from "#src/facts/layout/configRead.ts";
import { judge, sqliteWordsSchema } from "#src/facts/layout/version.ts";
import { rawConfigOf, VERSION_1 } from "#tests/helpers/storeConfigs.ts";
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

const UNREADABLE = { unreadable: sqliteWordsSchema.parse("file is not a database") };

/** Another repo's config, from this one's. */
const other = (data: ReturnType<typeof rawConfigOf>): ConfigRead =>
  readConfig(JSON.stringify({ ...data, repo: { id: "ffffffffffff", name: "other" } }));

describe("a folder not set up, or another repo's (Design 1)", () => {
  it("is not set up with no config, naming what's there, the relay and the lock not counted", () => {
    const none: ConfigRead = { is: "none" };
    expect(
      judge(seenWith({ config: none, sqlite: "absent", evolu: "absent" }), VERSION_1, REPO, PAIR),
    ).toEqual({ is: "not-set-up", found: [] });
    expect(judge(seenWith({ config: none }), VERSION_1, REPO, PAIR)).toEqual({
      is: "not-set-up",
      found: ["sqlite", "evolu"],
    });
    expect(judge(seenWith({ config: none, evolu: "absent" }), VERSION_1, REPO, PAIR)).toEqual({
      is: "not-set-up",
      found: ["sqlite"],
    });
  });

  it("is another repo's when the config says so, before anything else (cl-rp1's J)", () => {
    for (const config of [
      other(rawConfigOf("parity")),
      other({ ...rawConfigOf("parity"), format: 2 }),
      other({ ...rawConfigOf("parity"), extra: true }),
    ]) {
      expect(judge(seenWith({ config, sqlite: "absent" }), VERSION_1, REPO, PAIR)).toEqual({
        is: "wrong-repo",
        holds: "ffffffffffff",
      });
      expect(judge(seenWith({ config }), VERSION_1, null, PAIR).is).not.toBe("wrong-repo");
    }
  });
});

describe("a folder's version, by what's in it (Design 1)", () => {
  it("is diverged by a newer dalbo's config, and refused in words by a mistake", () => {
    const newer = readConfig(JSON.stringify({ ...rawConfigOf("parity"), format: 2 }));
    expect(judge(seenWith({ config: newer }), VERSION_1, REPO, PAIR)).toStrictEqual({
      is: "diverged",
      unknown: { format: 2 },
    });
    expect(judge(seenWith({ config: readConfig("{") }), VERSION_1, REPO, PAIR)).toEqual({
      is: "config-invalid",
      lines: ["the file: isn't JSON"],
    });
  });

  it("is missing, unreadable or unlisted by what the folder holds", () => {
    expect(judge(seenWith({ sqlite: "absent" }), VERSION_1, REPO, PAIR)).toEqual({
      is: "missing",
      stores: ["sqlite"],
    });
    expect(judge(seenWith({ sqlite: "absent", evolu: "absent" }), VERSION_1, REPO, PAIR)).toEqual({
      is: "missing",
      stores: ["sqlite", "evolu"],
    });
    expect(judge(seenWith({ sqlite: UNREADABLE }), VERSION_1, REPO, PAIR)).toEqual({
      is: "unreadable",
      store: "sqlite",
      why: "file is not a database",
    });
    expect(
      judge(seenWith({ config: configAs("sqlite") }), VERSION_1, REPO, idsOf("sqlite")),
    ).toEqual({
      is: "unlisted",
      stores: ["evolu"],
    });
  });
});

describe("a folder's version, by the stores a command opens (Design 1)", () => {
  it("judges the stores a command opens, and no other (Done when 9)", () => {
    const evoluOlder = seenWith({ config: configAs("parity"), evolu: "there", sqlite: UNREADABLE });
    expect(judge(evoluOlder, VERSION_1, REPO, idsOf("evolu"))).toEqual({ is: "current" });
    expect(judge(seenWith({ evolu: "absent" }), VERSION_1, REPO, idsOf("sqlite"))).toEqual({
      is: "current",
    });
    expect(judge(seenWith({ evolu: "absent" }), VERSION_1, REPO, PAIR)).toEqual({
      is: "missing",
      stores: ["evolu"],
    });
  });
});

describe("the worst of them, in order (V1)", () => {
  // each pair of neighbours: wrong repo, diverged, unreadable, unlisted, older, missing, current
  const older = { migrations: VERSION_1.slice(0, 4) };
  it.each([
    [
      "diverged over unreadable",
      seenWith({ sqlite: UNREADABLE, config: claiming(SIXTH) }),
      "diverged",
    ],
    [
      "unreadable over unlisted",
      seenWith({ config: configAs("sqlite"), sqlite: UNREADABLE }),
      "unreadable",
    ],
    ["unlisted over older", seenWith({ config: configAs("sqlite"), sqlite: older }), "unlisted"],
    ["older over missing", seenWith({ sqlite: older, evolu: "absent" }), "older"],
    ["missing over current", seenWith({ evolu: "absent" }), "missing"],
  ])("%s", (_, folder, worst) => {
    expect(judge(folder, VERSION_1, REPO, PAIR).is).toBe(worst);
  });

  it("says every store that's older together", () => {
    const config = claiming(versionOnes("second"));
    const seen = seenWith({ config, sqlite: { migrations: VERSION_1.slice(0, 3) } });
    expect(judge(seen, VERSION_1, REPO, PAIR)).toStrictEqual({
      is: "older",
      why: [
        { why: "migrations", store: "sqlite", missing: namesOf(VERSION_1.slice(3)) },
        { why: "migrations", store: "evolu", missing: namesOf(VERSION_1.slice(2)) },
      ],
    });
  });
});
