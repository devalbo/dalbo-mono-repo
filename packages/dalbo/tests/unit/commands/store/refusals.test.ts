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
import { RelaySlow } from "../../../../src/facts/evolu/waitFor.ts";
import { slowRefused } from "../../../../src/commands/store/refusals.ts";
import { succeeded } from "../../../../src/commands/result.ts";
import { wsAt } from "../../../helpers/parts.ts";
import { jsonPathSchema } from "../../../../src/facts/json/fileOps.ts";
import { FlagsInvalid } from "../../../../src/workspace/workspaceConfig.ts";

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

const SLOW = new RelaySlow(wsAt("localhost:4398/"), 5000);
const RELAY_SLOW = `dalbo: RELAY_SLOW: the relay at ${wsAt("localhost:4398/")} didn't answer within 5000 ms, so other authors' facts may be missing
  nothing was written: run this again`;

/** A command run with every store's opening refused as a relay silent past the wait. */
const slowly = (...command: readonly string[]) => {
  const fake = fakeContext({ files: workspaceFiles(), author: "cl-vk7", seen: SET_UP });
  const facts = { ...fake.ctx.facts, open: () => Promise.reject(SLOW) };
  return cli({ ...fake, ctx: { ...fake.ctx, facts } }, ...command);
};

describe("a relay silent past the wait, refused RELAY_SLOW (slice-022a, A17)", () => {
  it("refuses a read, and facts copy, naming the relay and the wait", async () => {
    for (const command of [["slices"], ["facts", "copy"]]) {
      const ran = await slowly(...command);
      expect([ran.code, ran.printed.join("\n")], command.join(" ")).toEqual([2, RELAY_SLOW]);
    }
  });

  it("refuses a command under its lock the same, and lets anything else through", async () => {
    expect(await slowRefused(() => Promise.reject(SLOW))).toMatchObject({ success: false });
    expect(await slowRefused(() => Promise.resolve(succeeded(1)))).toEqual(succeeded(1));
    await expect(slowRefused(() => Promise.reject(new Error("other")))).rejects.toThrow("other");
  });
});

describe("the feature flags not readable under a command's lock, refused FLAGS_INVALID (slice-012f, answer 1)", () => {
  it("refuses store import's and migrate's pages, naming the file", async () => {
    const file = jsonPathSchema.parse("/records/config/feature-flags.json");
    const refused = await slowRefused(() => Promise.reject(new FlagsInvalid(file, "not JSON")));
    expect(refused).toMatchObject({ success: false, error: { code: "FLAGS_INVALID" } });
  });
});
