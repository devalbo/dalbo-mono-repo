import { describe, expect, it } from "vitest";
import { readConfig } from "../../../../src/facts/layout/configRead.ts";
import type { StoreSeen } from "../../../../src/facts/layout/version.ts";
import { cli } from "../../../helpers/cli.ts";
import { fakeContext, workspaceFiles } from "../../../helpers/fakeContext.ts";
import { FAKE_REPO } from "../../../helpers/fakeLayout.ts";
import { configOf, VERSION_1 } from "../../../helpers/storeConfigs.ts";

/**
 * The config's repo, renamed or another's (cl-rv1's V38 on slice-003a2c, Design 1). Both expected to
 * fail, the code and the design differing, until cl-albo1 settles which changes (cl-rv1's msg 41).
 */

/** SQLite alone, a migration behind, its config written for `repo`. */
const olderFor = (repo: { readonly id: string; readonly name: string }): StoreSeen => ({
  config: readConfig(JSON.stringify(configOf("sqlite", repo))),
  sqlite: { migrations: VERSION_1.slice(0, 4) },
  evolu: "absent",
});

const migrated = async (seen: StoreSeen) => {
  const fake = fakeContext({ files: workspaceFiles(), author: "cl-rv1", seen });
  const done = await cli(fake, "facts", "migrate");
  return { fake, code: done.code, words: done.printed.join("\n") };
};

describe("the config's repo (V38)", () => {
  // "The name is never checked, since a repo may be renamed; `facts migrate` writes the one it has
  // now." The config is written with the name it had.
  it.fails("renamed, is opened, and facts migrate writes the name it has now", async () => {
    const { fake, code, words } = await migrated(olderFor({ ...FAKE_REPO, name: "its-old-name" }));
    expect(code, words).toBe(0);
    expect(fake.layout.written.map((config) => config.repo)).toEqual([FAKE_REPO]);
  });

  // The design's line names both repos by name and id; dalbo gives this one's id alone.
  it.fails("another's, is refused in the design's words, naming both", async () => {
    const { words } = await migrated(olderFor({ id: "ffffffffffff", name: "other" }));
    expect(words).toMatch(
      /STORE_WRONG_REPO: the store at .* is other's \(ffffffffffff\), and this repo is dalbo-mono-repo \(0123456789ab\)\n/u,
    );
  });
});
