import { SAID_NOTHING } from "#shared-test/opening.ts";
import { agentSchema, relayAddressSchema, storeFolderSchema } from "dalbo-facts";
import { wsAt } from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";
import { parityOver } from "#src/adapters/opening/parity.ts";
import type { Facts } from "#src/adapters/folderPorts.ts";
import { JUST_BUILT } from "#src/commands/store/judged.ts";
import { judgedStoreOf } from "#src/facts/layout/version.ts";
import { workspace } from "#tests/helpers/sliceCommands.ts";
import { configOf, THIS_REPO, newest } from "#tests/helpers/storeConfigs.ts";

/** Each store of a trio closed, whichever of them fails (slice-033, Design 6; case 10). */

/** A trio, judged current, its JSON store rooted in memory; and who opens it. */
const TRIO = judgedStoreOf(
  storeFolderSchema.parse("/stores/a"),
  { is: "current" },
  configOf("trio", THIS_REPO, newest),
);
const CHOICE: Parameters<Facts["open"]>[1] = {
  kind: "parity",
  author: agentSchema.parse("cl-vk7"),
  relay: relayAddressSchema.parse(wsAt("localhost:9/")),
  held: null,
  stillCurrent: JUST_BUILT,
  met: SAID_NOTHING,
};

/** The trio's ports, each store's close logged; Evolu's open fails when `evolu` says, and SQLite's close always. */
const logging = (evolu: "opens" | "fails") => {
  const { facts } = workspace({}).ctx;
  const log: ("json" | "sqlite" | "evolu")[] = [];
  const logged = <S extends AsyncDisposable>(name: "json" | "sqlite" | "evolu", store: S): S => ({
    ...store,
    [Symbol.asyncDispose]: () => {
      log.push(name);
      return name === "sqlite" ? Promise.reject(new Error("sqlite's close")) : Promise.resolve();
    },
  });
  const over = parityOver({
    ...facts,
    openJson: async (judged, as) => {
      const json = await facts.openJson(judged, as);
      return logged("json", json);
    },
    openSqlite: async (judged, as) => {
      const sqlite = await facts.openSqlite(judged, as);
      return logged("sqlite", sqlite);
    },
    openEvolu: async (judged, as) => {
      if (evolu === "fails") throw new Error("evolu's open");
      const opened = await facts.openEvolu(judged, as);
      return logged("evolu", opened);
    },
  });
  return { over, log };
};

describe("the stores of a trio, one of them failing", () => {
  it("closes those opened before one that fails to open, in the reverse, its error said (case 10)", async () => {
    // Arrange
    const { over, log } = logging("fails");

    // Act, Assert
    await expect(over.open(TRIO, CHOICE)).rejects.toMatchObject({
      suppressed: { message: "evolu's open" },
    });
    expect(log).toStrictEqual(["json", "sqlite"]);
  });

  it("closes each, in the reverse of opening, though one's close fails", async () => {
    // Arrange
    const { over, log } = logging("opens");
    const store = await over.open(TRIO, CHOICE);

    // Act, Assert
    await expect(store[Symbol.asyncDispose]()).rejects.toThrow("sqlite's close");
    expect(log).toStrictEqual(["evolu", "sqlite", "json"]);
  });
});
