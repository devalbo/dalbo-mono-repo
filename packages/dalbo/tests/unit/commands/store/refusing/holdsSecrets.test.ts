import { describe, expect, it } from "vitest";
import type { FolderPorts } from "#src/adapters/folderPorts.ts";
import { cli } from "#tests/helpers/cli.ts";
import { migrating } from "#tests/helpers/fakeFolder/migrateRuns.ts";
import { type Fake, fakeContext, workspaceFiles } from "#tests/helpers/fakeContext.ts";
import { type FolderSeen, SET_UP } from "#tests/helpers/storeConfigs.ts";
import { EVOLU_OLDER, SQLITE_OLDER } from "#tests/unit/commands/store/migrating/storesBehind.ts";

/** Whether a store's backups hold its secrets is the store's own answer, and never told by its name (slice-062h, Design 8). */

/** A folder where each answers what the other does: SQLite's backups hold secrets, and Evolu's its facts. */
const otherWayRound = (seen: FolderSeen): Fake => {
  const fake = fakeContext({ files: workspaceFiles("dalbo-mono-repo"), author: "cl-vk7", seen });
  const { facts } = fake.ctx;
  const inFolder: FolderPorts["inFolder"] = (folder) => {
    const [sqlite, evolu] = facts.inFolder(folder);
    if (sqlite === undefined || evolu === undefined) throw new Error("the folder keeps two");
    return [
      { ...sqlite, backup: evolu.backup },
      { ...evolu, backup: sqlite.backup },
    ];
  };
  return { ...fake, ctx: { ...fake.ctx, facts: { ...facts, inFolder } } };
};

describe("a store whose backups hold its secrets, whatever its name", () => {
  it("is said to have them in its backup, as it's brought up", async () => {
    // Act
    const { words } = await migrating(otherWayRound(SQLITE_OLDER), "sqlite");

    // Assert
    expect(words).toContain("it holds the store's secrets, as the store does");
  });

  it("is said to have lost them, where it's gone", async () => {
    // Act
    const { printed } = await cli(otherWayRound({ ...SET_UP, sqlite: "absent" }), "slices");

    // Assert
    expect(printed.join("\n")).toMatch(/its secrets went with it/u);
  });
});

describe("a store whose backups hold its facts, whatever its name", () => {
  it("is said to have the store in its backup, as it's brought up", async () => {
    // Act
    const { words } = await migrating(otherWayRound(EVOLU_OLDER), "evolu");

    // Assert
    expect(words).toContain("it holds the store, as the store does");
  });
});
