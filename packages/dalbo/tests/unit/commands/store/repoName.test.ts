import { VERSION_1 } from "dalbo-store-sqlite/shared-test";
import { describe, expect, it } from "vitest";
import { readConfig } from "../../../../src/facts/layout/configRead.ts";
import type { StoreSeen } from "../../../../src/facts/layout/version.ts";
import { cli } from "../../../helpers/cli.ts";
import { fakeContext, type FakeOptions, workspaceFiles } from "../../../helpers/fakeContext.ts";
import { FAKE_REPO } from "../../../helpers/fakeLayout.ts";
import {
  migrating,
  oldRows,
  rebuildFake,
  reviewed,
  versionOneSeen,
} from "../../../helpers/rebuildRuns.ts";
import { configOf } from "../../../helpers/storeConfigs.ts";
import { JSONL_FS } from "dalbo-facts";

/**
 * The config's repo, renamed or another's (cl-rv1's V38 on slice-003a2c, Design 1). Its name is
 * written from three places, one a way a store is brought up (slice-031a).
 */

const RENAMED = { ...FAKE_REPO, name: "its-old-name" };

/** SQLite alone, a migration behind, its config written for `repo`. */
const olderFor = (repo: typeof FAKE_REPO | null): StoreSeen => ({
  config: readConfig(JSON.stringify(configOf("sqlite", repo))),
  sqlite: { migrations: VERSION_1.slice(0, 4) },
  evolu: "absent",
  [JSONL_FS]: "absent",
});

/** The JSON store alone, a migration behind, its config written for the repo's old name. */
const olderJson = (): StoreSeen => ({
  config: readConfig(JSON.stringify(configOf(JSONL_FS, RENAMED, VERSION_1.at(3)))),
  sqlite: "absent",
  evolu: "absent",
  [JSONL_FS]: "there",
});

const migrated = async (seen: StoreSeen, more: FakeOptions) => {
  const fake = fakeContext({ files: workspaceFiles(), author: "cl-rv1", seen, ...more });
  const done = await cli(fake, "facts", "migrate");
  return { fake, code: done.code, words: done.printed.join("\n") };
};

describe("the config's repo (V38)", () => {
  // "The name is never checked, since a repo may be renamed; `facts migrate` writes the one it has
  // now."
  it("renamed, is opened, and facts migrate writes the name it has now", async () => {
    // Act
    const { fake, code, words } = await migrated(olderFor(RENAMED), {});

    // Assert
    expect(code, words).toBe(0);
    expect(fake.layout.written.map((config) => config.repo)).toEqual([FAKE_REPO]);
  });

  it("renamed, has the name it has now once its JSON store is brought up", async () => {
    // Act
    const { fake, code, words } = await migrated(olderJson(), { store: JSONL_FS });

    // Assert
    expect(code, words).toBe(0);
    expect(fake.layout.written.map((config) => config.repo)).toEqual([FAKE_REPO]);
  });

  it("renamed, has the name it has now once a store is rebuilt", async () => {
    // Arrange
    const seen = { ...versionOneSeen("sqlite"), config: olderFor(RENAMED).config };
    const fake = rebuildFake(await oldRows(), "sqlite", { seen });

    // Act
    const { code, words } = await migrating(fake, null, "--reviewed", await reviewed(fake));

    // Assert
    expect(code, words).toBe(0);
    expect(fake.layout.written.map((config) => config.repo)).toEqual([FAKE_REPO]);
  });
});

describe("the config's repo, none or another's (V38)", () => {
  it("none, stays none", async () => {
    // Act
    const { fake, code, words } = await migrated(olderFor(null), {});

    // Assert
    expect(code, words).toBe(0);
    expect(fake.layout.written.map((config) => config.repo)).toEqual([null]);
  });

  // The design's line gives this repo's name too; dalbo's words stand, its id (cl-albo1, at the reconciliation).
  it("another's, is refused, naming both", async () => {
    // Act
    const { words } = await migrated(olderFor({ id: "ffffffffffff", name: "other" }), {});

    // Assert
    expect(words).toMatch(
      /STORE_WRONG_REPO: the store at .* is other's \(ffffffffffff\), and this repo's id is 0123456789ab\n/u,
    );
  });
});
