import { VERSION_1 } from "dalbo-store-sqlite/shared-test";
import { describe, expect, it } from "vitest";
import { JSONL_FS } from "dalbo-facts";
import {
  listDiffersSchema,
  listHeldTo,
  type Migration,
  migrationSchema,
} from "dalbo-store-interface";
import { storeIdSchema } from "#src/facts/layout/config.ts";
import { readConfig } from "#src/facts/layout/configRead.ts";
import {
  judge,
  type StoreSeen,
  type StoreVersion,
  versionFound,
} from "#src/facts/layout/version.ts";
import { configOf, listOf, UNREADABLE, THIS_REPO, newest } from "#tests/helpers/storeConfigs.ts";
import { claiming, idsOf, namesOf, PAIR, REPO, seenWith, SIXTH, versionOnes } from "./seen.ts";

const SQLITE = storeIdSchema.parse("sqlite");
const changedHash = (m: Migration): Migration =>
  migrationSchema.parse({ ...m, hash: m.hash.replace(/^./u, (c) => (c === "0" ? "1" : "0")) });
const changedName = (m: Migration): Migration =>
  migrationSchema.parse({ ...m, name: m.name.replace("_facts", "_other") });

/** What a file with `list` in it is said to be, once it's open. */
const judged = (list: readonly Migration[]): StoreVersion => {
  const differs = listHeldTo(listOf(list), VERSION_1);
  return differs === null ? { is: "current" } : versionFound(SQLITE, differs);
};

/** What a list is judged where `migration` is the first in it that isn't dalbo's. */
const divergedBy = ({ name }: Migration): StoreVersion => ({
  is: "diverged",
  unknown: { migration: name },
});

describe("a list of migrations against dalbo's (V2)", () => {
  it("is older by each prefix, naming the rest in order, and current when whole", () => {
    // Act, Assert
    for (const at of [...VERSION_1.keys()].slice(1)) {
      expect(judged(VERSION_1.slice(0, at))).toStrictEqual({
        is: "older",
        why: [{ why: "migrations", store: "sqlite", missing: namesOf(VERSION_1.slice(at)) }],
      });
    }
    expect(judged(VERSION_1)).toStrictEqual({ is: "current" });
    expect(judged([])).toStrictEqual({ is: "not-dalbos", store: "sqlite" });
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

describe("a SQLite file that's no store of dalbo's, found as it's opened (slice-062, Design 4)", () => {
  it("is missing where it's gone, and unreadable in SQLite's words", () => {
    // Act, Assert
    expect(versionFound(SQLITE, { is: "missing", found: "no-file" })).toStrictEqual({
      is: "missing",
      stores: ["sqlite"],
    });
    expect(listHeldTo(UNREADABLE, VERSION_1)).toStrictEqual(UNREADABLE);
    expect(
      versionFound(SQLITE, listDiffersSchema.parse(listHeldTo(UNREADABLE, VERSION_1))),
    ).toStrictEqual({ ...UNREADABLE, store: "sqlite" });
  });
});

describe("each store's version is the config's claim (V4; slice-062, Design 1)", () => {
  it("takes the config's word for SQLite, as for the others: its file isn't opened to look", () => {
    // Arrange
    const config = claiming(versionOnes("second"));

    // Act, Assert
    expect(judge(seenWith({ config }), VERSION_1, REPO, idsOf("sqlite"))).toStrictEqual({
      is: "older",
      why: [{ why: "migrations", store: "sqlite", missing: namesOf(VERSION_1.slice(2)) }],
    });
    expect(
      judge(seenWith({ config: claiming(SIXTH) }), VERSION_1, REPO, idsOf("sqlite")),
    ).toStrictEqual({
      is: "diverged",
      unknown: { migration: SIXTH.name },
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
    expect(
      judge(seenWith({ config: claiming(SIXTH) }), VERSION_1, REPO, idsOf("evolu")),
    ).toStrictEqual({
      is: "diverged",
      unknown: { migration: SIXTH.name },
    });
  });
});

/** The trio set up at version 1, its JSON store's `store/` there, its claim `claim`. */
const trio = (claim: Migration, json: StoreSeen[typeof JSONL_FS]): StoreSeen => {
  const text = JSON.stringify(configOf("trio", THIS_REPO, newest)).replace(
    /(?<before>"type":"jsonl-fs",.*?"version":)\{[^}]*\}/u,
    `$<before>${JSON.stringify(claim)}`,
  );
  return seenWith({ config: readConfig(text), [JSONL_FS]: json });
};
const TRIO = idsOf("sqlite", "evolu", JSONL_FS);

describe("the JSON store by the config, as Evolu is (slice-003a3, part 4; cl-rp1's 3)", () => {
  const lastOnes = versionOnes("last");
  it("is current with its store/ there and its claim dalbo's newest", () => {
    // Act, Assert
    expect(judge(trio(lastOnes, "there"), VERSION_1, REPO, TRIO)).toStrictEqual({ is: "current" });
  });

  it("is missing when its store/ isn't there, as an entry added by hand is", () => {
    // Act, Assert
    expect(judge(trio(lastOnes, "absent"), VERSION_1, REPO, TRIO)).toStrictEqual({
      is: "missing",
      stores: [JSONL_FS],
    });
    expect(judge(trio(lastOnes, "absent"), VERSION_1, REPO, PAIR)).toStrictEqual({ is: "current" });
  });

  it("reads its claim: an earlier migration is older, one dalbo doesn't know diverged", () => {
    // Act, Assert
    expect(judge(trio(versionOnes("fourth"), "there"), VERSION_1, REPO, TRIO)).toStrictEqual({
      is: "older",
      why: [{ why: "migrations", store: JSONL_FS, missing: namesOf(VERSION_1.slice(4)) }],
    });
    expect(judge(trio(SIXTH, "there"), VERSION_1, REPO, TRIO)).toStrictEqual({
      is: "diverged",
      unknown: { migration: SIXTH.name },
    });
  });
});
