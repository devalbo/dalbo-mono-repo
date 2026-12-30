import { type HeldStore, heldStoreSchema } from "dalbo-facts";
import { VERSION_1, VERSION_4 } from "dalbo-store-sqlite/shared-test";
import { describe, expect, it } from "vitest";
import { allStand } from "#src/commands/store/migrating/whole/allStand.ts";
import { readConfig } from "#src/facts/layout/configRead.ts";
import { fakeContext, workspaceFiles } from "#tests/helpers/fakeContext.ts";
import { dataOf, errorOf } from "#tests/helpers/plainError.ts";
import {
  configOf,
  FAKE_REPO,
  type FolderSeen,
  listOf,
  UNREADABLE,
  newest,
  THIS_REPO,
} from "#tests/helpers/storeConfigs.ts";
import { behind, WHERE } from "#tests/unit/commands/store/migrating/storesBehind.ts";

/** How every store stands before a run, judged together (slice-062h, Design 3). */

const { sqlite: SQLITE, evolu: EVOLU, "jsonl-fs": LOGS } = heldStoreSchema.enum;

interface Of {
  readonly older?: readonly HeldStore[];
  readonly lost?: readonly HeldStore[];
  /** The folder otherwise than its config says. */
  readonly but?: Partial<FolderSeen>;
}
/** The three stores, `older` of them a migration behind, and `lost` of them not there. */
const standing = ({ older, lost, but }: Of) => {
  const set = behind(configOf("trio", FAKE_REPO, newest), older ?? []);
  const isIn = (store: HeldStore) => (lost?.includes(store) === true ? "absent" : "there");
  const seen: FolderSeen = {
    config: readConfig(JSON.stringify(set)),
    sqlite: isIn(SQLITE),
    evolu: isIn(EVOLU),
    [LOGS]: isIn(LOGS),
    ...but,
  };
  const { ctx } = fakeContext({ files: workspaceFiles("dalbo-mono-repo"), author: "cl-vk7", seen });
  return allStand({ ctx, set, seen, where: WHERE });
};
const saidOf = async (asked: ReturnType<typeof standing>) => {
  const stands = await asked;
  return dataOf(stands).map(({ entry, bringUp, isLost, isOlder }) => [
    entry.type,
    { lacks: bringUp?.missing, isLost, isOlder },
  ]);
};
const LAST = VERSION_1.slice(-1).map(({ name }) => name);

const CURRENT = { lacks: undefined, isLost: false, isOlder: false };
const OLDER = { lacks: LAST, isLost: false, isOlder: true };

describe("how every store of a folder stands", () => {
  it("is said of each by itself, in the config's order", async () => {
    // Act
    const said = await saidOf(standing({ older: [EVOLU, LOGS] }));

    // Assert
    expect(said).toStrictEqual([
      [SQLITE, CURRENT],
      [EVOLU, OLDER],
      [LOGS, OLDER],
    ]);
  });

  it("is lost where its files aren't there, and older too where it was so when it was lost", async () => {
    // Act
    const said = await saidOf(standing({ older: [EVOLU], lost: [SQLITE, EVOLU] }));

    // Assert
    expect(said).toStrictEqual([
      [SQLITE, { ...CURRENT, isLost: true }],
      [EVOLU, { ...CURRENT, isLost: true, isOlder: true }],
      [LOGS, CURRENT],
    ]);
  });

  it("goes by SQLite's own list, though its config says it's current", async () => {
    // Act
    const said = await saidOf(standing({ but: { list: listOf(VERSION_1.slice(0, -1)) } }));

    // Assert
    expect(said).toStrictEqual([
      [SQLITE, OLDER],
      [EVOLU, CURRENT],
      [LOGS, CURRENT],
    ]);
  });
});

const newestOf = (migrations: typeof VERSION_4) => {
  const last = migrations.at(-1);
  if (last === undefined) throw new Error("a version has a migration");
  return last;
};
const TRIO = configOf("trio", FAKE_REPO, newest);
/** Evolu as version 1 left it, and the others at a later dalbo's newest. */
const EVOLU_TOO_OLD: typeof TRIO = {
  ...TRIO,
  stores: TRIO.stores.map((entry) =>
    entry.type === "parity"
      ? entry
      : { ...entry, version: newestOf(entry.type === EVOLU ? VERSION_1 : VERSION_4) },
  ),
};

describe("what no run mends", () => {
  it("is refused as it is for any command: stores that are all lost, with nothing to fill them from", async () => {
    // Act
    const stands = await standing({ lost: [SQLITE, EVOLU, LOGS] });

    // Assert
    expect(errorOf(stands).code).toBe("STORE_MISSING");
  });

  it("is refused where SQLite's file can't be read, though another store is older", async () => {
    // Act
    const stands = await standing({ older: [EVOLU], but: { list: UNREADABLE } });

    // Assert
    expect(errorOf(stands).code).toBe("STORE_UNREADABLE");
  });
});

describe("a store from before this dalbo can bring one up", () => {
  it("is refused as one from too long ago, though the others are current", async () => {
    // Arrange
    const seen: FolderSeen = {
      config: readConfig(JSON.stringify(EVOLU_TOO_OLD)),
      sqlite: "there",
      evolu: "there",
      [LOGS]: "there",
      list: listOf(VERSION_4),
    };
    const { ctx } = fakeContext({
      files: workspaceFiles("dalbo-mono-repo"),
      author: "cl-vk7",
      seen,
      known: VERSION_4,
    });

    // Act
    const stands = await allStand({ ctx, set: EVOLU_TOO_OLD, seen, where: WHERE });

    // Assert
    expect(errorOf(stands).code).toBe("STORE_TOO_OLD");
  });
});

describe("a config that isn't this repo's", () => {
  it("is refused where the config is another repo's", async () => {
    // Arrange
    const config = readConfig(JSON.stringify(configOf("trio", THIS_REPO, newest)));

    // Act
    const stands = await standing({ but: { config } });

    // Assert
    expect(errorOf(stands).code).toBe("STORE_WRONG_REPO");
  });
});
