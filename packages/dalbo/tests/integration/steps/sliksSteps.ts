import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { type DataTable, Given, Then } from "quickpickle";
import { expect } from "vitest";
import { filePathSchema } from "../../../src/adapters/ports.ts";
import { columnsOf } from "../../../src/commands/store/export.ts";
import { type CsvRow, csvOf } from "../../../src/facts/export/csv.ts";
import { MANIFEST, manifestFileOf, manifestSchema } from "../../../src/facts/export/manifest.ts";
import { filesOf, type ZipFile, zipNameSchema, zipOf } from "../../../src/facts/export/zip.ts";
import { type DalboFacts, type FactType, fieldNameSchema } from "../../../src/facts/schema.ts";
import { JSONL_FS } from "../../../src/facts/storeWhere.ts";
import type { Scenario } from "../../helpers/featureWorld.ts";
import { filesUnder, rootOf } from "../../helpers/jsonStoreHeld.ts";
import { storeOf } from "../../helpers/realDalbo.ts";

/**
 * slice-012c's verification: messages put in a scenario's store as a user would, by `facts import` of
 * an export holding them (cl-albo1 msg 459, 1), since no command here writes a slik. The store's own
 * export gives the repo, the version and its other rows; the messages' kinds are written in, each
 * kind's columns as this dalbo's schema has them; the store is emptied and built again from it, every
 * store of the set's, the JSON store's too (R9, cl-albo1 msg 477).
 */

/** A message's reference, `cl-vk7/181`: its writer and its number. */
const MESSAGE = /^([a-z][\w-]*)\/(\d+)$/u;

/** A row id for the n-th row of a scenario: 16 bytes as base64url, as Evolu's ids are, its last digit `A`. */
const idOf = (kind: string, n: number): string =>
  `${`${kind}${String(n)}`.padEnd(21, "A").slice(0, 21)}A`;

/** The n-th message's time: a second apart, in order. */
const timeOf = (n: number): string => new Date(Date.UTC(2026, 11, 20, 14, 0, n)).toISOString();

const REPO = "0123456789ab";

const cells = (row: Record<string, string | number | null>): CsvRow =>
  new Map(Object.entries(row).map(([name, value]) => [fieldNameSchema.parse(name), value]));

/** A kind's file of these rows, every other column of the schema's left empty. */
const kindFile = (
  type: FactType<DalboFacts>,
  rows: readonly CsvRow[],
): ZipFile & { rows: number } => ({
  name: zipNameSchema.parse(`${type}.csv`),
  bytes: new TextEncoder().encode(csvOf(columnsOf(type), rows)),
  rows: rows.length,
});

/** A scenario's messages as the two kinds' rows: each written, and to each agent it's addressed to. */
const messageRows = (table: DataTable): { written: CsvRow[]; addressed: CsvRow[] } => {
  const written: CsvRow[] = [];
  const addressed: CsvRow[] = [];
  for (const [at, { message = "", to = "", text = "" }] of table.hashes().entries()) {
    const [, writer = "", number = "0"] = MESSAGE.exec(message) ?? [];
    const slikId = idOf("slik", at);
    written.push(
      cells({
        id: slikId,
        author: writer,
        repoId: REPO,
        atTime: timeOf(at),
        writtenByAgent: writer,
        slikNumber: Number(number),
        slikText: text,
      }),
    );
    for (const [each, agent] of to.split(", ").entries()) {
      addressed.push(
        cells({
          id: idOf(`to${String(at)}n`, each),
          author: writer,
          atTime: timeOf(at),
          slikId,
          toAgent: agent,
        }),
      );
    }
  }
  return { written, addressed };
};

Given("the store holds these messages:", async (world: Scenario, table: DataTable) => {
  const { written, addressed } = messageRows(table);
  await imported(world, written, addressed);
});

/** SQLite's and Evolu's rows: the store exported, the messages written into its zip, built again from it. */
const imported = async (
  world: Scenario,
  written: readonly CsvRow[],
  addressed: readonly CsvRow[],
): Promise<void> => {
  await world.setUp("pnpm dalbo facts export base.zip --author devalbo");
  const read = filesOf(await readFile(world.path("base.zip")));
  if (read.is !== "read") throw new Error(`the store's export can't be read: ${read.why}`);
  const base = manifestSchema.parse(
    JSON.parse(new TextDecoder().decode(read.files.find(({ name }) => name === MANIFEST)?.bytes)),
  );
  const mine = [kindFile("slikWritten", written), kindFile("slikAddressedTo", addressed)];
  const kinds = read.files
    .filter((file) => file.name !== MANIFEST)
    .map(
      (file) =>
        mine.find(({ name }) => name === file.name) ?? {
          ...file,
          rows: base.files.find(({ name }) => name === file.name)?.rows ?? 0,
        },
    );
  const manifest = await manifestFileOf(kinds, base.repo, base.version);
  await writeFile(world.path("messages.zip"), zipOf([...kinds, manifest]));
  await rm(storeOf(world.folder), { recursive: true, force: true });
  await rm(rootOf(world.folder), { recursive: true, force: true });
  const built = await world.run("pnpm dalbo facts import messages.zip --author devalbo");
  if (built.code !== 0)
    throw new Error(`the messages weren't imported: ${built.stderr}${built.stdout}`);
};

Given(
  /^(\S+) has said (\S+) to (\S+)$/u,
  async (world: Scenario, agent: string, label: string, message: string) => {
    await world.setUp(`pnpm dalbo label ${message} ${label} --author ${agent}`);
  },
);

Then(/^it refuses, (\S+), naming (\S+)$/u, (world: Scenario, code: string, message: string) => {
  const said = `${world.ran.stdout}${world.ran.stderr}`;
  expect(said).toContain(code);
  expect(said).toContain(message);
});

// slice-012c, A (cl-albo1 msg 463) as R8 has it (msg 477): the JSON store's old rows rewritten by `facts migrate`
// and its claim brought up, or refused on a row of no kind any schema had. The old rows are fixtures written by
// `main`'s JSON store at `fddde93`, which the build's code can't write, and the unknown kind's by hand, its fault:
// `docs/dalbo/features/texts/json-log-*-before-slice-012c.jsonl`, a case a file.

/** The newest migration before slice-012c's, by name and by drizzle's hash of its SQL. */
const BEFORE_012C = {
  name: "20261214020800_facts",
  hash: "f9ac036f1c2a046de03803524fb90361a1585a034b9d84c7dc3c1275962b5952",
};

const configFile = (world: Scenario): string => join(storeOf(world.folder), "dalbo-store.json");

/** The config's JSON store entry's claim, read. */
const jsonClaim = async (world: Scenario): Promise<unknown> => {
  const config: unknown = JSON.parse(await readFile(configFile(world), "utf8"));
  const stores: unknown =
    typeof config === "object" && config !== null ? Reflect.get(config, "stores") : [];
  const entry: unknown = (Array.isArray(stores) ? stores : []).find(
    (each: unknown) =>
      typeof each === "object" && each !== null && Reflect.get(each, "type") === JSONL_FS,
  );
  return typeof entry === "object" && entry !== null ? Reflect.get(entry, "version") : undefined;
};

Given("the JSON store claims the version before slice-012c's", async (world: Scenario) => {
  const config: unknown = JSON.parse(await readFile(configFile(world), "utf8"));
  const stores: unknown =
    typeof config === "object" && config !== null ? Reflect.get(config, "stores") : [];
  for (const entry of Array.isArray(stores) ? stores : []) {
    if (typeof entry === "object" && entry !== null && Reflect.get(entry, "type") === JSONL_FS) {
      Reflect.set(entry, "version", BEFORE_012C);
    }
  }
  await writeFile(configFile(world), `${JSON.stringify(config, null, 2)}\n`);
});

/** Each fixture by what a scenario calls it: the first two written by `main`'s store, the third by hand, its fault. */
const FIXTURES: Readonly<Record<string, string>> = {
  "a slikAnswers": "answers",
  "a slikWritten replacing another": "replaces",
  "a row of a kind no dalbo had": "unknown-kind",
};

const logOf = (world: Scenario): string =>
  join(rootOf(world.folder), "store", "days", "2026-12-20.log.jsonl");

Given(
  /^the JSON store's log holds (.+), written before slice-012c$/u,
  async (world: Scenario, row: string) => {
    const fixture = join(
      "..",
      "..",
      "docs",
      "dalbo",
      "features",
      "texts",
      `json-log-${FIXTURES[row] ?? row}-before-slice-012c.jsonl`,
    );
    await mkdir(dirname(logOf(world)), { recursive: true });
    await writeFile(logOf(world), await readFile(fixture, "utf8"), { flag: "a" });
  },
);

/** The rows of the JSON store's logs, each line parsed. */
const loggedRows = async (world: Scenario): Promise<readonly Record<string, unknown>[]> => {
  const files = await filesUnder(filePathSchema.parse(join(rootOf(world.folder), "store")));
  return Object.entries(files)
    .filter(([path]) => path.endsWith(".log.jsonl"))
    .flatMap(([, text]) => text.split("\n").filter((line) => line !== ""))
    .map((line): Record<string, unknown> => {
      const row: unknown = JSON.parse(line);
      return typeof row === "object" && row !== null ? { ...row } : {};
    });
};

// R8 and its label (cl-albo1 msgs 477, 478): an old row rewritten, the new one labelled `migrated`.
Then(
  /^its logs hold a slikRelatesTo of relation (\w+), labelled migrated because "(.+)…"$/u,
  async (world: Scenario, relation: string, because: string) => {
    const rows = await loggedRows(world);
    const related = rows.find((row) => row.type === "slikRelatesTo" && row.relation === relation);
    expect(related, `a slikRelatesTo of relation ${relation}`).toBeDefined();
    const label = rows.find(
      (row) =>
        row.type === "rowLabelled" && row.aboutId === related?.id && row.label === "migrated",
    );
    expect(label, "its migrated label").toBeDefined();
    expect(String(label?.labelledBecause)).toContain(because);
  },
);

Then(
  /^the JSON store's logs hold (\d+) (\w+)$/u,
  async (world: Scenario, count: string, type: string) => {
    expect((await loggedRows(world)).filter((row) => row.type === type)).toHaveLength(
      Number(count),
    );
  },
);

Then("no row in its logs carries replacesSlikId or is a slikAnswers", async (world: Scenario) => {
  const rows = await loggedRows(world);
  expect(rows.filter((row) => "replacesSlikId" in row || row.type === "slikAnswers")).toEqual([]);
});

Then(
  "the JSON store claims a version newer than the one before slice-012c's",
  async (world: Scenario) => {
    const claim = await jsonClaim(world);
    const name: unknown =
      typeof claim === "object" && claim !== null ? Reflect.get(claim, "name") : null;
    expect(name).toMatch(/^\d{14}_/u);
    expect(claim).not.toEqual(BEFORE_012C);
  },
);

Then("the JSON store still claims the version before slice-012c's", async (world: Scenario) => {
  expect(await jsonClaim(world)).toEqual(BEFORE_012C);
});
