import { describe, expect, it } from "vitest";
import { readConfig } from "../../../../src/facts/layout/configRead.ts";
import type { StoreSeen } from "../../../../src/facts/layout/version.ts";
import { sqliteWordsSchema } from "../../../../src/facts/layout/version.ts";
import { cli } from "../../../helpers/cli.ts";
import type { FakeOptions } from "../../../helpers/fakeContext.ts";
import { fakeContext, workspaceFiles } from "../../../helpers/fakeContext.ts";
import { FAKE_REPO, SET_UP } from "../../../helpers/fakeLayout.ts";
import { configOf } from "../../../helpers/storeConfigs.ts";
import { JSONL_FS } from "../../../../src/facts/storeWhere.ts";

const BACKUPS = "/home/me/.local/share/dalbo/backups/dalbo-mono-repo-0123456789ab";
const THERE = { backupsThere: ["2026-12-11T08-00-00Z", "2026-12-12T08-00-00Z"] };
const said = async (seen: StoreSeen, more: FakeOptions = {}) => {
  const fake = fakeContext({ files: workspaceFiles(), author: "cl-vk7", seen, ...more });
  return (await cli(fake, "slices")).printed.join("\n");
};
const oneSqlite = (sqlite: StoreSeen["sqlite"]): StoreSeen => ({
  config: readConfig(JSON.stringify(configOf("sqlite", FAKE_REPO))),
  sqlite,
  evolu: "absent",
  [JSONL_FS]: "absent",
});
const UNREADABLE = { unreadable: sqliteWordsSchema.parse("file is not a database") };

describe("refusals naming the newest backup (choice 8)", () => {
  it("a lost Evolu: its secrets are in the newest backup", async () => {
    expect(await said({ ...SET_UP, evolu: "absent" }, THERE)).toMatch(
      new RegExp(
        `\\n {2}its secrets went with it; the newest backup has them: ${BACKUPS}-evolu-2026-12-12T08-00-00Z\\n`,
        "u",
      ),
    );
  });

  it("no store left to fill from, and an unreadable file with one store: the newest backup", async () => {
    const newest = `\\n {2}the newest backup: ${BACKUPS}-sqlite-2026-12-12T08-00-00Z\\n {2}or start with an empty store`;
    expect(await said(oneSqlite("absent"), THERE)).toMatch(new RegExp(newest, "u"));
    expect(await said(oneSqlite(UNREADABLE), THERE)).toMatch(new RegExp(newest, "u"));
  });

  it("puts the mv's paths in double quotes, escaping what a shell would read", async () => {
    const words = await said(
      { ...SET_UP, sqlite: UNREADABLE },
      { testStoreDir: '/tmp/a$b"c`d\\e', clock: [0] },
    );
    expect(words).toContain(
      String.raw`mv "/tmp/a\$b\"c\`d\\e/dalbo-db.sqlite" "/tmp/a\$b\"c\`d\\e/dalbo-db.sqlite-aside-19700101T000000Z"`,
    );
  });
});
