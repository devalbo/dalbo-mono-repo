import { cp, mkdir, readdir, readFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { Given, Then } from "quickpickle";
import { expect } from "vitest";
import { NO_REPO_ID } from "../../../../src/commands/storeAccess.ts";
import { filesOf } from "../../../../src/facts/export/zip.ts";
import { measureNameSchema } from "../../../../src/facts/kinds/brands.ts";
import { DEFAULT_LISTS } from "../../../../src/facts/kinds/lists.ts";
import { TEN_SECONDS } from "../../../../src/facts/lockWait.ts";
import { FACTS } from "../../../../src/facts/schema.ts";
import { agentSchema } from "../../../../src/facts/sliceSchema.ts";
import {
  DALBO_SQLITE,
  makeSqliteStore,
  migrationsFolderSchema,
  openSqliteStore,
} from "../../../../src/facts/sqliteStore.ts";
import { LOCK_SENTENCES, LOCKS_ROW } from "../../../../src/recording/usage/lockWords.contract.ts";
import { rowsOf, rowsOfCsv } from "../../../helpers/commandsRun.ts";
import { beforeEachCommand, MAINTAINER, type Scenario } from "../../../helpers/featureWorld.ts";
import { pendingTextOf } from "../../../helpers/locks/pendingFiles.ts";
import { freshFolder, storeOf } from "../../../helpers/realDalbo.ts";
import { sliceAddedFact } from "../../../helpers/sliceFacts.ts";
import { sqliteIn } from "../../../helpers/storeFiles.ts";

/**
 * slice-033a's step sentences, each read by the contract's own (`LOCK_SENTENCES`); what each means is in the slice's
 * `contract.md`. A line is read by `LOCKS_ROW`, the definition it's printed by. No exact time is looked at.
 */

const said = LOCK_SENTENCES;
type Line = ReturnType<typeof LOCKS_ROW.read>;

const HEAD =
  /^command\s+lock\s+runs\s+refused\s+median wait\s+longest wait\s+median hold\s+longest hold$/u;

/** The lines of a `usage --locks`, or null for what isn't one. */
const linesIn = (stdout: string): readonly Line[] | null => {
  const [head = "", ...lines] = stdout.trimEnd().split("\n");
  return HEAD.test(head) ? lines.map((line) => LOCKS_ROW.read(line)) : null;
};

/** The table the scenario's last command printed. */
const listed = (world: Scenario): readonly Line[] => {
  const lines = linesIn(world.ran.stdout);
  if (lines === null) throw new Error(`no table of locks: ${world.ran.stdout}${world.ran.stderr}`);
  return lines;
};

const linesOf = (world: Scenario, command: string): readonly Line[] =>
  listed(world).filter((line) => line.command === command);

const lineOf = (world: Scenario, command: string, lock: string): Line => {
  const [line, ...more] = linesOf(world, command).filter((each) => each.lock === lock);
  expect(more, `one line for ${command} on ${lock}`).toEqual([]);
  if (line === undefined) throw new Error(`no line for ${command} on ${lock}`);
  return line;
};

/** Each scenario's table before the command it's at: kept as the next command starts. */
const earlier = new WeakMap<Scenario, readonly Line[]>();
beforeEachCommand((world) => {
  const lines = world.hasRun ? linesIn(world.ran.stdout) : null;
  if (lines !== null) earlier.set(world, lines);
  return Promise.resolve();
});

Then(said.listed.pattern, (world: Scenario, ...words: string[]) => {
  const { command, lock } = said.listed.captured(words);
  lineOf(world, command, lock);
});

Then(said.listedAlone.pattern, (world: Scenario, ...words: string[]) => {
  const { command, lock } = said.listedAlone.captured(words);
  expect(linesOf(world, command).map((line) => line.lock)).toEqual([lock]);
});

Then(said.notListed.pattern, (world: Scenario, ...words: string[]) => {
  const { command } = said.notListed.captured(words);
  expect(linesOf(world, command)).toEqual([]);
});

Then(said.refused.pattern, (world: Scenario, ...words: string[]) => {
  const { command, lock, refused, wait } = said.refused.captured(words);
  const line = lineOf(world, command, lock);
  expect(line.refused).toBe(refused);
  expect(line.longestWait).toBeGreaterThanOrEqual(wait);
});

Then(said.asBefore.pattern, (world: Scenario, ...words: string[]) => {
  const { command, lock } = said.asBefore.captured(words);
  const was = (earlier.get(world) ?? []).filter(
    (line) => line.command === command && line.lock === lock,
  );
  expect(was, "a line in the table before").toHaveLength(1);
  expect([lineOf(world, command, lock)]).toEqual(was);
});

Then(said.noHold.pattern, (world: Scenario, ...words: string[]) => {
  const { command, lock } = said.noHold.captured(words);
  expect(lineOf(world, command, lock)).toMatchObject({ medianHold: null, longestHold: null });
});

Then(said.timed.pattern, (world: Scenario, ...words: string[]) => {
  const { label } = said.timed.captured(words);
  const lines = world.ran.stderr.split("\n");
  expect(lines.filter((line) => line.startsWith(`  ${label}  `))).toHaveLength(1);
});

/** Both kinds of row one store of the set holds, as `facts export` gives them. */
const rowsIn = async (world: Scenario, store: string) => {
  const zip = join(await freshFolder(), "rows.zip");
  await world.setUp(`DALBO_STORE=${store} pnpm dalbo facts export ${zip} --author ${MAINTAINER}`);
  const read = filesOf(new Uint8Array(await readFile(zip)));
  if (read.is === "refused") throw new Error(read.why);
  const of = (kind: string) =>
    rowsOfCsv(new TextDecoder().decode(read.files.find(({ name }) => name === kind)?.bytes));
  return { ran: of("commandRan.csv"), measured: of("measured.csv") };
};

Then(said.kept.pattern, async (world: Scenario, ...words: string[]) => {
  const { command } = said.kept.captured(words);
  const waiting = await pendingTextOf(world.folder);
  const stores = (["sqlite", "evolu", "jsonl-fs"] as const).filter((store) => world.holds(store));
  const kept = [];
  for (const store of stores) {
    const { ran, measured } = await rowsIn(world, store);
    const [first] = rowsOf(ran, command).toSorted((a, b) =>
      (a["startedAt"] ?? "").localeCompare(b["startedAt"] ?? ""),
    );
    const its = measured.filter((row) => row["aboutId"] === first?.["id"]);
    // A wait and a hold, of one lock at least.
    expect(its.length, `${command}'s measures in ${store}`).toBeGreaterThanOrEqual(2);
    for (const row of its) {
      expect(row).toMatchObject({
        aboutKind: "commandRan",
        measuredBy: "dalbo",
        author: first?.["author"],
      });
      expect(row["atTime"]).toBe(first?.["atTime"]);
    }
    expect(waiting, `${command}'s run still waits`).not.toContain(
      `"startedAt":"${first?.["startedAt"] ?? ""}"`,
    );
    kept.push(its.toSorted((a, b) => (a["id"] ?? "").localeCompare(b["id"] ?? "")));
  }
  for (const each of kept) expect(each).toEqual(kept[0]);
});

/** The last migration before slice-033a's: named, so the store is as old whatever has come since. */
const LAST_BEFORE = "20261220162356_facts";

/** Every row of every kind in SQLite's file, by its table. */
const everyRow = (world: Scenario): ReadonlyMap<string, readonly string[]> => {
  using db = new DatabaseSync(sqliteIn(storeOf(world.folder)), { readOnly: true });
  const tables = db
    .prepare(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT GLOB '[_s][_q][dl]*'",
    )
    .all()
    .map((row) => String(row["name"]));
  return new Map(
    tables.map((name) => [
      name,
      db
        .prepare(`SELECT * FROM "${name}"`)
        .all()
        .map((row) => JSON.stringify(row)),
    ]),
  );
};
const older = new WeakMap<Scenario, ReadonlyMap<string, readonly string[]>>();

// Made as `SQLite's store is a migration behind` makes its own; with measures in it, the table this slice makes again.
Given(said.older.pattern, async (world: Scenario, ...words: string[]) => {
  const { slice } = said.older.captured(words);
  const folder = storeOf(world.folder);
  await rm(folder, { recursive: true, force: true });
  await mkdir(folder, { recursive: true });
  const migrations = world.path("older-migrations");
  await cp(DALBO_SQLITE.migrations, migrations, { recursive: true });
  for (const name of await readdir(migrations)) {
    if (/^\d{14}_/u.test(name) && name > LAST_BEFORE)
      await rm(join(migrations, name), { recursive: true });
  }
  const schema = {
    ...DALBO_SQLITE,
    migrations: migrationsFolderSchema.parse(migrations),
    // A repo's own measure: dalbo's own list had none.
    lists: { ...DEFAULT_LISTS, measures: [measureNameSchema.parse("from-before")] },
  };
  const file = sqliteIn(folder);
  makeSqliteStore(schema, file, TEN_SECONDS);
  {
    await using store = openSqliteStore(schema, file, agentSchema.parse(MAINTAINER), TEN_SECONDS);
    const added = sliceAddedFact({ repoId: NO_REPO_ID, sliceId: slice, sliceName: "from before" });
    const measures = ["daily", "hook", "by-hand"].map((measuredBy, at) => ({
      ...FACTS.measured.parse({
        repoId: NO_REPO_ID,
        atTime: added.atTime,
        aboutKind: null,
        aboutId: null,
        measureName: "from-before",
        measuredValue: at,
        measureUnit: "ms",
        measuredBy,
        fromSlikId: null,
        fromSlikNamed: null,
      }),
      type: "measured" as const,
    }));
    await store.write([added, ...measures]);
  }
  await world.setUp(`pnpm dalbo init --store sqlite --author ${MAINTAINER}`);
  older.set(world, everyRow(world));
});

Then("every row the older store held is there", (world: Scenario) => {
  const [was, now] = [older.get(world), everyRow(world)];
  expect(was?.get("measured") ?? []).toHaveLength(3);
  for (const [table, rows] of was ?? []) {
    expect(now.get(table) ?? [], table).toEqual(expect.arrayContaining([...rows]));
  }
});
