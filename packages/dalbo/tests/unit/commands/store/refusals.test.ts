import { syncsAtSchema, RelaySyncSlowError } from "dalbo-store-interface";
import { message } from "@optique/core/message";
import { describe, expect, it } from "vitest";
import { readConfig } from "#src/facts/layout/configRead.ts";
import { cli } from "#tests/helpers/cli.ts";
import { factsWith } from "#tests/helpers/fakeFolder/factsWith.ts";
import { type FakeOptions, fakeContext, workspaceFiles } from "#tests/helpers/fakeContext.ts";
import { FAKE_REPO, SET_UP } from "#tests/helpers/fakeLayout.ts";
import { configOf, type FolderSeen, UNREADABLE, newest } from "#tests/helpers/storeConfigs.ts";
import { agentSchema, type Clock, lockWaitMsSchema, filePathSchema, JSONL_FS } from "dalbo-facts";
import { evoluFolderSchema, evoluUnreadable } from "dalbo-store-evolu";
import { slowRefused } from "#src/commands/store/refusals.ts";
import { succeeded } from "#src/commands/result.ts";
import { wsAt } from "dalbo-facts/shared-test";
import { ConfigInvalid } from "#src/workspace/workspaceConfig.ts";

const BACKUPS = "/home/me/.local/share/dalbo/backups/dalbo-mono-repo-0123456789ab";
const THERE: FakeOptions = { backupsThere: ["2026-12-11T08-00-00Z", "2026-12-12T08-00-00Z"] };
const said = async (seen: FolderSeen, more: FakeOptions) => {
  const fake = fakeContext({
    files: workspaceFiles("dalbo-mono-repo"),
    author: "cl-vk7",
    seen,
    ...more,
  });
  const told = await cli(fake, "slices");
  return told.printed.join("\n");
};
const oneSqlite = (sqlite: Pick<FolderSeen, "sqlite" | "list">): FolderSeen => ({
  config: readConfig(JSON.stringify(configOf("sqlite", FAKE_REPO, newest))),
  ...sqlite,
  evolu: "absent",
  [JSONL_FS]: "absent",
});

describe("refusals naming the newest backup (choice 8)", () => {
  it("a lost Evolu: its secrets are in the newest backup", async () => {
    // Act, Assert
    const outcome = await said({ ...SET_UP, evolu: "absent" }, THERE);
    expect(outcome).toMatch(
      new RegExp(
        `\\n {2}its secrets went with it; the newest backup has them: ${BACKUPS}-evolu-2026-12-12T08-00-00Z\\n`,
        "u",
      ),
    );
  });

  it("no store left to fill from, and an unreadable file with one store: the newest backup", async () => {
    // Arrange
    const backupSaid = `\\n {2}the newest backup: ${BACKUPS}-sqlite-2026-12-12T08-00-00Z\\n {2}move any dalbo-db.sqlite-wal and -shm aside before one of its is put back: SQLite would write them over it\\n {2}or start with an empty store`;

    // Act, Assert
    const outcome = await said(oneSqlite({ sqlite: "absent" }), THERE);
    expect(outcome).toMatch(new RegExp(backupSaid, "u"));
    const unread = await said(oneSqlite({ sqlite: "there", list: UNREADABLE }), THERE);
    expect(unread).toMatch(new RegExp(backupSaid, "u"));
  });

  it("puts the mv's paths in double quotes, escaping what a shell would read", async () => {
    // Act
    const words = await said(
      { ...SET_UP, list: UNREADABLE },
      { testStoreDir: '/tmp/a$b"c`d\\e', clock: [0] },
    );

    // Assert
    expect(words).toContain(
      String.raw`mv "/tmp/a\$b\"c\`d\\e/dalbo-db.sqlite" "/tmp/a\$b\"c\`d\\e/dalbo-db.sqlite-aside-19700101T000000Z"`,
    );
  });
});

describe("a spoilt SQLite file, and what's beside it (slice-033d2)", () => {
  it("moves what SQLite keeps beside a spoilt file with it, by names that still belong together", async () => {
    // Arrange
    const file = "/tmp/a/dalbo-db.sqlite";
    const files = {
      ...workspaceFiles("dalbo-mono-repo"),
      [`${file}-wal`]: "",
      [`${file}-shm`]: "",
    };
    const aside = `${file}-aside-19700101T000000Z`;

    // Act
    const words = await said(
      { ...SET_UP, list: UNREADABLE },
      { testStoreDir: "/tmp/a", clock: [0], files },
    );

    // Assert
    expect(words).toContain(
      `move it aside, with what SQLite keeps beside it and would write over the new one, and fill it from the other store: mv "${file}" "${aside}", then mv "${file}-wal" "${aside}-wal", then mv "${file}-shm" "${aside}-shm", then pnpm dalbo facts copy`,
    );
  });
});

const now: Clock["now"] = () => 0;

const SLOW = new RelaySyncSlowError({
  store: "evolu",
  at: syncsAtSchema.parse(wsAt("localhost:4398/")),
  waitMs: lockWaitMsSchema.parse(5000),
});
const RELAY_SLOW = `dalbo: RELAY_SLOW: the relay at ${wsAt("localhost:4398/")} didn't answer within 5000 ms, so other authors' facts may be missing
  nothing was written: run this again`;

type Command = readonly ("copy" | "facts" | "slices")[];
/** A command run with every store's opening refused by `thrown`: a relay silent past the wait, but where it's said. */
const refusedOver = (thrown: Error, command: Command) => {
  const fake = fakeContext({
    clock: [0],
    files: workspaceFiles("dalbo-mono-repo"),
    author: "cl-vk7",
    seen: SET_UP,
  });
  const open = () => Promise.reject(thrown);
  // The stores read together, and each made whole.
  const facts = { ...factsWith(fake.ctx.facts, { open }), open };
  return cli({ ...fake, ctx: { ...fake.ctx, facts } }, ...command);
};

describe("a relay silent past the wait, refused RELAY_SLOW (slice-022a, A17)", () => {
  it("refuses a read, and facts copy, naming the relay and the wait", async () => {
    // Arrange
    const commands: readonly Command[] = [["slices"], ["facts", "copy"]];

    // Act, Assert
    for (const command of commands) {
      const ran = await refusedOver(SLOW, command);
      expect([ran.code, ran.printed.join("\n")], command.join(" ")).toStrictEqual([2, RELAY_SLOW]);
    }
  });

  it("refuses a command under its lock the same, and lets anything else through", async () => {
    // Act, Assert
    await expect(slowRefused(now, () => Promise.reject(SLOW))).resolves.toMatchObject({
      success: false,
    });
    const passed = await slowRefused(now, () => Promise.resolve(succeeded(1)));
    expect(passed).toStrictEqual(succeeded(1));
    await expect(slowRefused(now, () => Promise.reject(new Error("other")))).rejects.toThrow(
      "other",
    );
  });
});

const FOLDER = evoluFolderSchema.parse("/home/me/dalbo-db-evolu");
const AUTHOR = agentSchema.parse("cl-rp1");
const DATABASE = `${FOLDER}/dalbo-db-cl-rp1-abcdefghijklmnopqrstuv.db`;
const NOT_A_DATABASE: Parameters<typeof evoluUnreadable>[2] = {
  type: "UnknownError",
  error: { message: "a secret in it", cause: { extendedCode: 26 } },
};
const FULL = Object.assign(new Error("ENOSPC: a secret in it"), { code: "ENOSPC" });
const LEAVE = `put that right, and run this again. Leave the folder and all that's in it: every author's secret is there, and can't be made again`;
const NEVER = `never move or remove it: what's locked by it can't be opened by another. Put right who may read it, or bring that one file back from a backup`;
const secretOf = (name: "authors/cl-rp1.secret" | "group.secret") =>
  filePathSchema.parse(`${FOLDER}/${name}`);

const FAULTS = [
  {
    what: "a database: moved with what SQLite keeps beside it, and filled by its own author",
    thrown: evoluUnreadable(
      FOLDER,
      {
        is: "database",
        author: AUTHOR,
        files: [DATABASE, `${DATABASE}-wal`].map((file) => filePathSchema.parse(file)),
      },
      NOT_A_DATABASE,
    ),
    says: `cl-rp1's Evolu database can't be read: SQLite error 26: it isn't a SQLite database
  run this again; if it says so again: mv "${DATABASE}" "${DATABASE}-aside-19700101T000000Z", then mv "${DATABASE}-wal" "${DATABASE}-aside-19700101T000000Z-wal", then pnpm dalbo facts copy --author cl-rp1
  with no other store, put it back from the newest backup`,
  },
  {
    what: "an author's secret: never moved",
    thrown: evoluUnreadable(
      FOLDER,
      { is: "secret", author: AUTHOR, file: secretOf("authors/cl-rp1.secret") },
      FULL,
    ),
    says: `${FOLDER}/authors/cl-rp1.secret, the secret cl-rp1's Evolu database is locked by, can't be read: file error ENOSPC: the disk is full
  ${NEVER}`,
  },
  {
    what: "the group's secret: every author's",
    thrown: evoluUnreadable(
      FOLDER,
      { is: "secret", author: null, file: secretOf("group.secret") },
      FULL,
    ),
    says: `${FOLDER}/group.secret, the secret every author's Evolu database is locked by, can't be read: file error ENOSPC: the disk is full
  ${NEVER}`,
  },
  {
    what: "the folder",
    thrown: evoluUnreadable(FOLDER, { is: "folder" }, FULL),
    says: `${FOLDER} can't be listed: file error ENOSPC: the disk is full
  ${LEAVE}`,
  },
  {
    what: "a database that couldn't be made",
    thrown: evoluUnreadable(FOLDER, { is: "making", author: AUTHOR }, FULL),
    says: `cl-rp1's Evolu database couldn't be made in ${FOLDER}: file error ENOSPC: the disk is full
  nothing was written: ${LEAVE}`,
  },
];

describe("what of Evolu's can't be read or made, refused STORE_UNREADABLE (slices 033d and 033d2)", () => {
  it.each(FAULTS)("says of $what, by a read and by facts copy", async ({ thrown, says }) => {
    // Arrange
    const commands: readonly Command[] = [["slices"], ["facts", "copy"]];

    // Act
    const ran = await Promise.all(commands.map((command) => refusedOver(thrown, command)));

    // Assert
    const endings = ran.map(({ code, printed }) => [code, printed.join("\n")]);
    const refusal = [2, `dalbo: STORE_UNREADABLE: ${says}`];
    expect(endings).toStrictEqual([refusal, refusal]);
  });
});

describe("no config to read a setting from, under a command's lock: CONFIG_INVALID (slices 012f and 043)", () => {
  it("refuses store import's and migrate's pages as the config says it", async () => {
    // Arrange
    const refusal: ConfigInvalid["refusal"] = {
      code: "CONFIG_INVALID",
      message: message`the file's wrong`,
    };

    // Act
    const refused = await slowRefused(now, () => Promise.reject(new ConfigInvalid(refusal)));

    // Assert
    expect(refused).toStrictEqual({ success: false, error: refusal });
  });
});
