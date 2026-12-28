import { VERSION_1 } from "dalbo-store-sqlite/shared-test";
import { describe, expect, it } from "vitest";
import { JSONL_FS } from "dalbo-facts";
import { type Migration, migrationSchema } from "dalbo-store-interface";
import { readConfig } from "#src/facts/layout/configRead.ts";
import { judge, type StoreSeen, type StoreVersion } from "#src/facts/layout/version.ts";
import { configOf, rawConfigOf } from "#tests/helpers/storeConfigs.ts";
import { claiming, idsOf, namesOf, PAIR, REPO, seenWith, SIXTH, versionOnes } from "./seen.ts";

const changedHash = (m: Migration): Migration =>
  migrationSchema.parse({ ...m, hash: m.hash.replace(/^./u, (c) => (c === "0" ? "1" : "0")) });
const changedName = (m: Migration): Migration =>
  migrationSchema.parse({ ...m, name: m.name.replace("_facts", "_other") });

const judged = (list: readonly Migration[]): StoreVersion =>
  judge(seenWith({ sqlite: { migrations: list } }), VERSION_1, REPO, idsOf("sqlite"));

/** What a list is judged where `migration` is the first in it that isn't dalbo's. */
const divergedBy = ({ name }: Migration): StoreVersion => ({
  is: "diverged",
  unknown: { migration: name },
});

describe("a list of migrations against dalbo's (V2)", () => {
  it("is older by each prefix, naming the rest in order, and current when whole", () => {
    // Act, Assert
    for (const at of VERSION_1.keys()) {
      expect(judged(VERSION_1.slice(0, at))).toEqual({
        is: "older",
        why: [{ why: "migrations", store: "sqlite", missing: namesOf(VERSION_1.slice(at)) }],
      });
    }
    expect(judged(VERSION_1)).toEqual({ is: "current" });
  });

  it("is diverged by any one changed, left out or swapped, naming it, and by a sixth", () => {
    // Act, Assert
    for (const [at, m] of VERSION_1.entries()) {
      expect(judged(VERSION_1.with(at, changedHash(m)))).toStrictEqual(divergedBy(m));
      expect(judged(VERSION_1.with(at, changedName(m)))).toStrictEqual(divergedBy(changedName(m)));
    }
    for (const [at, next] of VERSION_1.slice(1).entries()) {
      const [before, m] = [VERSION_1.slice(0, at), VERSION_1.slice(at, at + 1)];
      expect(judged([...before, ...VERSION_1.slice(at + 1)])).toStrictEqual(divergedBy(next));
      const swapped = [...before, next, ...m, ...VERSION_1.slice(at + 2)];
      expect(judged(swapped)).toStrictEqual(divergedBy(next));
    }
    expect(judged([...VERSION_1, SIXTH])).toStrictEqual(divergedBy(SIXTH));
  });
});

describe("Evolu by the config, SQLite by its own list (V4)", () => {
  it("takes SQLite's list over what the config says of it", () => {
    // Arrange
    const raw = rawConfigOf("parity");
    const config = readConfig(
      JSON.stringify(raw).replace(
        /"8551454e[0-9a-f]+"(?=\}\},\{"id":"evolu")/u,
        JSON.stringify("b".repeat(64)),
      ),
    );
    expect(config.is).toBe("read");

    // Act, Assert
    expect(judge(seenWith({ config }), VERSION_1, REPO, idsOf("sqlite"))).toEqual({
      is: "current",
    });
  });

  it("reads Evolu's claim: an earlier migration is older, one dalbo doesn't know diverged", () => {
    // Arrange
    const config = claiming(versionOnes("second"));

    // Act, Assert
    expect(judge(seenWith({ config }), VERSION_1, REPO, idsOf("evolu"))).toStrictEqual({
      is: "older",
      why: [{ why: "migrations", store: "evolu", missing: namesOf(VERSION_1.slice(2)) }],
    });
    expect(judge(seenWith({ config: claiming(SIXTH) }), VERSION_1, REPO, idsOf("evolu"))).toEqual({
      is: "diverged",
      unknown: { migration: SIXTH.name },
    });
  });
});

/** The trio set up at version 1, its JSON store's `store/` there, its claim `claim`. */
const trio = (claim: Migration, json: StoreSeen[typeof JSONL_FS]): StoreSeen => {
  const text = JSON.stringify(configOf("trio")).replace(
    /(?<before>"type":"jsonl-fs",.*?"version":)\{[^}]*\}/u,
    `$<before>${JSON.stringify(claim)}`,
  );
  return seenWith({ config: readConfig(text), [JSONL_FS]: json });
};
const TRIO = idsOf("sqlite", "evolu", JSONL_FS);

describe("the JSON store by the config, as Evolu is (slice-003a3, part 4; cl-rp1's 3)", () => {
  const newest = versionOnes("last");
  it("is current with its store/ there and its claim dalbo's newest", () => {
    // Act, Assert
    expect(judge(trio(newest, "there"), VERSION_1, REPO, TRIO)).toEqual({ is: "current" });
  });

  it("is missing when its store/ isn't there, as an entry added by hand is", () => {
    // Act, Assert
    expect(judge(trio(newest, "absent"), VERSION_1, REPO, TRIO)).toEqual({
      is: "missing",
      stores: [JSONL_FS],
    });
    expect(judge(trio(newest, "absent"), VERSION_1, REPO, PAIR)).toEqual({ is: "current" });
  });

  it("reads its claim: an earlier migration is older, one dalbo doesn't know diverged", () => {
    // Act, Assert
    expect(judge(trio(versionOnes("fourth"), "there"), VERSION_1, REPO, TRIO)).toEqual({
      is: "older",
      why: [{ why: "migrations", store: JSONL_FS, missing: namesOf(VERSION_1.slice(4)) }],
    });
    expect(judge(trio(SIXTH, "there"), VERSION_1, REPO, TRIO)).toEqual({
      is: "diverged",
      unknown: { migration: SIXTH.name },
    });
  });
});
