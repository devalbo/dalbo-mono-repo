import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { Given, Then } from "quickpickle";
import { type Inferred, nonEmptyFreeText } from "dalbo-brands";
import { type FileText, fileTextSchema, type HeldStore } from "dalbo-facts";
import { expect } from "vitest";
import type { FeatureWord } from "#tests/helpers/featureWords.ts";
import { filesOf, type ZipName, zipNameSchema } from "#src/facts/export/zip.ts";
import { LOCKS_ROW } from "#src/recording/usage/lockWords.contract.ts";
import { LOCK_SENTENCES } from "#tests/helpers/across/lockSentences.ts";
import { rowsOf, rowsOfCsv } from "#tests/helpers/commandsRun.ts";
import { beforeEachCommand, MAINTAINER, type Scenario } from "#tests/helpers/featureWorld.ts";
import { pendingTextOf } from "#tests/helpers/locks/pending/pendingFiles.ts";
import { storeBefore } from "#tests/helpers/locks/storeBefore.ts";
import { freshFolder, storeOf } from "#tests/helpers/realDalbo.ts";
import { sqliteIn } from "dalbo-store-sqlite/shared-test";

/**
 * slice-033a's step sentences, each read by the contract's own (`LOCK_SENTENCES`); what each means is in the slice's
 * `contract.md`. A line is read by `LOCKS_ROW`, the definition it's printed by. No exact time is looked at.
 */

const said = LOCK_SENTENCES;
type Line = ReturnType<typeof LOCKS_ROW.read>;

const HEAD =
  /^command\s+lock\s+runs\s+refused\s+median wait\s+longest wait\s+median hold\s+longest hold$/u;

/** The lines of a `usage --locks`, or null for what isn't one. */
const linesIn = (stdout: Scenario["ran"]["stdout"]): readonly Line[] | null => {
  const [head = "", ...lines] = stdout.trimEnd().split("\n");
  return HEAD.test(head) ? lines.map((line) => LOCKS_ROW.read(line)) : null;
};

/** The table the scenario's last command printed. */
const listed = (world: Scenario): readonly Line[] => {
  const lines = linesIn(world.ran.stdout);
  if (lines === null) throw new Error(`no table of locks: ${world.ran.stdout}${world.ran.stderr}`);
  return lines;
};

const linesOf = (world: Scenario, command: Line["command"]): readonly Line[] =>
  listed(world).filter((line) => line.command === command);

const lineOf = (world: Scenario, command: Line["command"], lock: Line["lock"]): Line => {
  const [line, ...more] = linesOf(world, command).filter((each) => each.lock === lock);
  expect(more, `one line for ${command} on ${lock}`).toStrictEqual([]);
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

Then(said.listed.pattern, (world: Scenario, ...words: readonly FeatureWord[]) => {
  const { command, lock } = said.listed.captured(words);
  lineOf(world, command, lock);
});

Then(said.listedAlone.pattern, (world: Scenario, ...words: readonly FeatureWord[]) => {
  const { command, lock } = said.listedAlone.captured(words);
  expect(linesOf(world, command).map((line) => line.lock)).toStrictEqual([lock]);
});

Then(said.notListed.pattern, (world: Scenario, ...words: readonly FeatureWord[]) => {
  const { command } = said.notListed.captured(words);
  expect(linesOf(world, command)).toStrictEqual([]);
});

Then(said.refused.pattern, (world: Scenario, ...words: readonly FeatureWord[]) => {
  const { command, lock, refused, wait } = said.refused.captured(words);
  const line = lineOf(world, command, lock);
  expect(line.refused).toBe(refused);
  expect(line.longestWait).toBeGreaterThanOrEqual(wait);
});

Then(said.asBefore.pattern, (world: Scenario, ...words: readonly FeatureWord[]) => {
  const { command, lock } = said.asBefore.captured(words);
  const was = (earlier.get(world) ?? []).filter(
    (line) => line.command === command && line.lock === lock,
  );
  expect(was, "a line in the table before").toHaveLength(1);
  expect([lineOf(world, command, lock)]).toStrictEqual(was);
});

Then(said.noHold.pattern, (world: Scenario, ...words: readonly FeatureWord[]) => {
  const { command, lock } = said.noHold.captured(words);
  expect(lineOf(world, command, lock)).toMatchObject({ medianHold: null, longestHold: null });
});

Then(said.timed.pattern, (world: Scenario, ...words: readonly FeatureWord[]) => {
  const { label } = said.timed.captured(words);
  const lines = world.ran.stderr.split("\n");
  // A lock had more than once in the command has how often beside it: `folder lock wait ×2`.
  const named = new RegExp(`^  ${label}(?: ×[0-9]+)?  `, "u");
  expect(lines.filter((line) => named.test(line))).toHaveLength(1);
});

const RAN = zipNameSchema.parse("commandRan.csv");
const MEASURED = zipNameSchema.parse("measured.csv");

/** Both kinds of row one store of the set holds, as `facts export` gives them. */
const rowsIn = async (world: Scenario, store: HeldStore) => {
  const folder = await freshFolder();
  const zip = join(folder, "rows.zip");
  await world.setUp(`DALBO_STORE=${store} pnpm dalbo facts export ${zip} --author ${MAINTAINER}`);
  const contents = await readFile(zip);
  const read = filesOf(new Uint8Array(contents));
  if (read.is === "refused") throw new Error(read.why);
  const of = (kind: ZipName) =>
    rowsOfCsv(new TextDecoder().decode(read.files.find(({ name }) => name === kind)?.bytes));
  return { ran: of(RAN), measured: of(MEASURED) };
};

Then(said.kept.pattern, async (world: Scenario, ...words: readonly FeatureWord[]) => {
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
  for (const each of kept) expect(each).toStrictEqual(kept[0]);
});

const tableSchema = nonEmptyFreeText("the name of one of SQLite's tables");
type FactTable = Inferred<typeof tableSchema>;
type Rows = ReadonlyMap<FactTable, readonly FileText[]>;

/** Every row of every kind in SQLite's file, by its table. */
const everyRow = (world: Scenario): Rows => {
  using db = new DatabaseSync(sqliteIn(storeOf(world.folder)), { readOnly: true });
  const tables = db
    .prepare(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT GLOB '[_s][_q][dl]*'",
    )
    .all()
    .map((row) => tableSchema.parse(row["name"]));
  return new Map(
    tables.map((name) => [
      name,
      db
        .prepare(`SELECT * FROM "${name}"`)
        .all()
        .map((row) => fileTextSchema.parse(JSON.stringify(row))),
    ]),
  );
};
const older = new WeakMap<Scenario, Rows>();

Given(said.older.pattern, async (world: Scenario, ...words: readonly FeatureWord[]) => {
  const { slice } = said.older.captured(words);
  await storeBefore(storeOf(world.folder), world.path("older-migrations"), slice);
  await world.setUp(`pnpm dalbo init --store sqlite --author ${MAINTAINER}`);
  older.set(world, everyRow(world));
});

Then("every row the older store held is there", (world: Scenario) => {
  const [was, now] = [older.get(world), everyRow(world)];
  expect(was?.get(tableSchema.parse("measured")) ?? []).toHaveLength(3);
  for (const [table, rows] of was ?? []) {
    expect(now.get(table) ?? [], table).toStrictEqual(expect.arrayContaining([...rows]));
  }
});
