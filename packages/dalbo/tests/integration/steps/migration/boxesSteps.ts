import { mkdir, readFile, writeFile } from "node:fs/promises";
import { filesOf } from "../../../../src/facts/export/zip.ts";
import { join } from "node:path";
import { type DataTable, Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { agentNameSchema, timestampSchema } from "../../../../src/facts/kinds/brands.ts";
import { JSONL_FS } from "../../../../src/facts/storeWhere.ts";
import type { Scenario } from "../../../helpers/featureWorld.ts";
import { rootOf } from "../../../helpers/jsonStoreHeld.ts";
import {
  boxFilesOf,
  keyOf,
  lastRunOf,
  MESSAGES,
  reportOf,
  reportPathOf,
  rowsOfSlik,
  runMigration,
  servedAt,
  slikRows,
  stateOf,
} from "./migrationWorld.ts";

/**
 * cl-rv1's own sentences for slice-012f's checks, beside the contract's: the header fields by hand, the clock, the
 * counts the check makes itself, the gate and the guard. The gate's, the guard's and the runs' words are the
 * contract's (answers 4, 37, 39, 40).
 */

/** The contract's authors, the five boxes' and devalbo, in answer 16's order: two rounds, devalbo last. */
const AUTHORS = ["cl-albo1", "cl-ops1", "cl-rp1", "cl-rv1", "cl-vk7"] as const;

// The fields as written, a row a message, `none` for no relations; C3's way back is held to them (answer 27).
Given("the messages' header fields are:", (world: Scenario, table: DataTable) => {
  for (const { message = "", to = "", at = "", relations = "" } of table.hashes()) {
    stateOf(world).fields.set(message, {
      to: to.split(", "),
      at: timestampSchema.parse(at),
      relations: relations === "none" ? [] : relations.split(", "),
    });
  }
});

Given(/^the clock reads (\S+)$/u, (world: Scenario, time: string) => {
  stateOf(world).clock = timestampSchema.parse(time);
});

/** A run as set-up: it exits 0, or the scenario fails there. */
const ranAsSetUp = async (world: Scenario, author: string, commit: string): Promise<void> => {
  stateOf(world).author = author;
  stateOf(world).commit = commit;
  const run = await runMigration(
    world,
    ["--commit", commit, "--author", author],
    author === "devalbo" ? null : author,
  );
  expect({ code: run.code, out: run.stdout }, `${author}'s run at ${commit}`).toMatchObject({
    code: 0,
  });
};

Given(
  /^(\S+) has run the migration at (\S+)$/u,
  async (world: Scenario, agent: string, commit: string) => {
    await ranAsSetUp(world, agentNameSchema.parse(agent), commit);
  },
);

// Answer 16's whole order (answer 37: a rehearsal is the whole sitting).
Given(/^every author has run the migration at (\S+)$/u, async (world: Scenario, commit: string) => {
  for (const author of [...AUTHORS, ...AUTHORS, "devalbo"]) await ranAsSetUp(world, author, commit);
});

When(
  /^the migration is run at (\S+) with --author (\S+) and DALBO_CLANKER (\S+)$/u,
  async (world: Scenario, commit: string, author: string, clanker: string) => {
    await runMigration(
      world,
      ["--commit", commit, "--author", author],
      clanker === "unset" ? null : clanker,
    );
  },
);

When(/^(\S+) runs the migration gate$/u, async (world: Scenario, agent: string) => {
  const author = agentNameSchema.parse(agent);
  await runMigration(world, ["--gate", "--author", author], author === "devalbo" ? null : author);
});

/**
 * Answer 10's identities, each side counted by the check (answers 15, 27): `files` from the fixture, rows from the
 * export, `relationsNamed`, `inboxLines` and `linesSeen` as the scenario counted them by hand; the report's `counts`
 * must agree. Each inbox line counts once, by its fate (answer 57): seen where any message it names is seen or waits,
 * else listed; what's said of one message among several is listed `forTheRecord`, in neither (answer 60, Q8).
 */
Then(
  /^(\S+)'s counts hold, with (\d+) relations? named and (\d+) inbox lines?, (\d+) seen$/u,
  async (world: Scenario, agent: string, named: string, lines: string, seen: string) => {
    const commit = stateOf(world).commit ?? "";
    const run = await lastRunOf(world, agent);
    const counts = run.find((line) => line.kind === "counts" && line.box === agent);
    if (counts?.kind !== "counts") throw new Error(`${agent}'s last run has no counts line`);
    const rows = await slikRows(world);
    const mine = rows.filter((row) => row.type === "slikWritten" && row.writtenByAgent === agent);
    const listed = (whys: readonly string[]): number =>
      run.filter(
        (line) =>
          line.kind === "listed" &&
          whys.includes(line.why) &&
          line.path.startsWith(`${MESSAGES}/by-${agent}/`) &&
          !line.path.endsWith("/inbox.md"),
      ).length;
    const relationRows = mine.flatMap((row) =>
      rowsOfSlik(rows, "slikRelatesTo", keyOf(agent, String(row.slikNumber))),
    ).length;
    const seens = rows.filter((row) => row.type === "slikSeen" && row.seenByAgent === agent).length;
    expect(counts).toMatchObject({
      files: boxFilesOf(world, commit, agent).length,
      rows: mine.length,
      relationsNamed: Number(named),
      relationRows,
      inboxLines: Number(lines),
      linesSeen: Number(seen),
      seens,
    });
    const inbox = `${MESSAGES}/by-${agent}/inbox.md`;
    const inboxListed = run.filter(
      (line) => line.kind === "listed" && line.path === inbox && !line.forTheRecord,
    ).length;
    // what's kept whole counts as listed: a header among the files, an inbox line for its fate (answer 67)
    const unmapped = (inInbox: boolean): number =>
      run.filter(
        (line) =>
          line.kind === "unmapped" &&
          line.path.startsWith(`${MESSAGES}/by-${agent}/`) &&
          (line.path === inbox) === inInbox,
      ).length;
    expect(counts.files).toBe(
      counts.rows + listed(["header-unread", "not-a-message"]) + unmapped(false),
    );
    expect(counts.inboxLines, "inboxLines = linesSeen + listed lines not for the record").toBe(
      counts.linesSeen + inboxListed + unmapped(true),
    );
    expect(counts.relationsNamed).toBe(
      counts.relationRows + listed(["target-not-found", "no-box-here"]) + counts.waiting,
    );
  },
);

Then(/^(\S+)'s last run wrote (\d+) rows?$/u, async (world: Scenario, agent: string, n: string) => {
  const counts = (await lastRunOf(world, agent)).flatMap((line) =>
    line.kind === "counts" ? [line.written] : [],
  );
  expect(counts.reduce((sum, each) => sum + each, 0)).toBe(Number(n));
});

Then(/^the report lists (\S+) as (\S+)$/u, async (world: Scenario, path: string, why: string) => {
  const author = stateOf(world).author ?? "";
  const listed = (await lastRunOf(world, author)).filter(
    (line) => line.kind === "listed" && line.path === `${MESSAGES}/${path}`,
  );
  // an inbox's lines share its path, so one listed line of that reason among them
  expect(listed.map((line) => (line.kind === "listed" ? line.why : null))).toContain(why);
});

Then(
  /^(\S+)'s last run has no (\S+) line$/u,
  async (world: Scenario, agent: string, kind: string) => {
    expect((await lastRunOf(world, agent)).filter((line) => line.kind === kind)).toEqual([]);
  },
);

Then(/^(\S+\/\d+) is in the store once$/u, async (world: Scenario, key: string) => {
  expect(rowsOfSlik(await slikRows(world), "slikWritten", key)).toHaveLength(1);
});

Then(/^(\S+\/\d+) isn't in the store$/u, async (world: Scenario, key: string) => {
  expect(rowsOfSlik(await slikRows(world), "slikWritten", key)).toEqual([]);
});

Then(
  /^(\S+)'s seen of (\S+\/\d+) is at (\S+)$/u,
  async (world: Scenario, agent: string, key: string, at: string) => {
    const seens = rowsOfSlik(await slikRows(world), "slikSeen", key).filter(
      (row) => row.seenByAgent === agent,
    );
    expect(seens.map((row) => row.atTime)).toEqual([timestampSchema.parse(at)]);
  },
);

Then(/^(\S+) has written no message$/u, async (world: Scenario, agent: string) => {
  const rows = await slikRows(world);
  expect(rows.filter((row) => row.type === "slikWritten" && row.writtenByAgent === agent)).toEqual(
    [],
  );
});

// Answer 9: the report a file a runner, each run appended from its `run` line, its page beside it.
Then(
  /^(\S+)'s report holds (\d+) runs?, with its page$/u,
  async (world: Scenario, agent: string, n: string) => {
    expect((await reportOf(world, agent)).filter((line) => line.kind === "run")).toHaveLength(
      Number(n),
    );
    await expect(readFile(reportPathOf(world, agent, "md"), "utf8")).resolves.not.toBe("");
  },
);

// Answer 17: each store of the scenario's read alone, `DALBO_STORE=<store>`, the slik rows row for row.
Then("the slik rows are the same on each of the scenario's stores", async (world: Scenario) => {
  const each = (["sqlite", "evolu", JSONL_FS] as const).filter((store) => world.holds(store));
  const read = async (store: string): Promise<string> => {
    await world.setUp(`DALBO_STORE=${store} pnpm dalbo facts export ${store}.zip --author devalbo`);
    return store;
  };
  const exports = [];
  for (const store of each) exports.push(await read(store));
  expect(exports.length).toBeGreaterThan(0);
  const rowsOf = async (store: string): Promise<string> =>
    JSON.stringify((await slikRowsOfZip(world, `${store}.zip`)).toSorted());
  const first = await rowsOf(exports[0] ?? "");
  for (const store of exports.slice(1)) expect(await rowsOf(store), store).toBe(first);
});

/** The slik rows of an export already made, each row whole. */
const slikRowsOfZip = async (world: Scenario, zip: string): Promise<readonly string[]> => {
  const read = filesOf(await readFile(world.path(zip)));
  if (read.is !== "read") throw new Error(`${zip} can't be read: ${read.why}`);
  return read.files
    .filter(({ name }) => name.startsWith("slik") && name.endsWith(".csv"))
    .map(({ name, bytes }) => `${name}\n${new TextDecoder().decode(bytes)}`);
};

/** The rendered message pages, by path, noted then compared (Y2). */
const renderedMessages = async (world: Scenario): Promise<Record<string, string>> => {
  const commit = stateOf(world).commit ?? "";
  const pages: Record<string, string> = {};
  for (const path of servedAt(world, commit).keys()) {
    if (!/\/msg-\d+\.md$/u.test(path)) continue;
    pages[path] = await readFile(join(rootOf(world.folder), "sliks", "messages", path), "utf8");
  }
  return pages;
};

const noted = new WeakMap<Scenario, Record<string, string>>();

Given("the rendered messages are noted", async (world: Scenario) => {
  noted.set(world, await renderedMessages(world));
});

Then("the rendered messages are as they were", async (world: Scenario) => {
  expect(await renderedMessages(world)).toEqual(noted.get(world));
});

// As on `records`: the boxes in the JSON root's `sliks/messages/` too, which `BOX_NOT_IMPORTED` reads (E1).
Given(/^the boxes at (\S+) are on records too$/u, async (world: Scenario, commit: string) => {
  for (const [path, text] of servedAt(world, commit)) {
    const file = join(rootOf(world.folder), "sliks", "messages", path);
    await mkdir(join(file, ".."), { recursive: true });
    await writeFile(file, text);
  }
});

/**
 * Answer 22, each `to-<agent>.md` rendered against its writer's messages (msg 647, 1): the numbers it lists, in
 * order, are the messages to that agent by the scenario's fields, so no line of a box is read by a grammar.
 */
Then("each rendered index lists its writer's messages to its agent", async (world: Scenario) => {
  const wanted = new Map<string, number[]>();
  for (const [key, { to }] of stateOf(world).fields) {
    const [writer = "", n = ""] = key.split("/");
    for (const agent of to.filter((each) => each !== "nobody")) {
      const index = `by-${writer}/to-${agent}.md`;
      wanted.set(index, [...(wanted.get(index) ?? []), Number(n)]);
    }
  }
  for (const [index, numbers] of wanted) {
    const page = await readFile(join(rootOf(world.folder), "sliks", "messages", index), "utf8");
    const listed = page
      .split("\n")
      .flatMap((line) => /^- msg (\d+), /u.exec(line)?.[1] ?? [])
      .map(Number);
    expect(listed, index).toEqual(numbers.toSorted((a, b) => a - b));
  }
});

// A difference's reason (answer 18's list, 60's to-in-byte-order), in the last run of the file's writer, its box's owner.
Then(
  /^the report names (\S+)'s difference as (\S+)$/u,
  async (world: Scenario, path: string, why: string) => {
    const author = /^by-([^/]+)\//u.exec(path)?.[1] ?? "";
    const named = (await lastRunOf(world, author)).flatMap((line) =>
      line.kind === "difference" && line.path === `${MESSAGES}/${path}` ? [line.why] : [],
    );
    expect(named).toContain(why);
  },
);
