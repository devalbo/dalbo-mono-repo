import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { Before, type DataTable, Given, Then } from "quickpickle";
import { expect } from "vitest";
import { columnsOf } from "../../../src/commands/store/export.ts";
import { type CsvRow, csvOf } from "../../../src/facts/export/csv.ts";
import { MANIFEST, manifestFileOf, manifestSchema } from "../../../src/facts/export/manifest.ts";
import { filesOf, type ZipFile, zipNameSchema, zipOf } from "../../../src/facts/export/zip.ts";
import { nodeFileOps } from "../../../src/adapters/node/fileOps.ts";
import { nodeClock, nodeLock } from "../../../src/adapters/node/lock.ts";
import { jsonRootSchema } from "../../../src/facts/json/jsonFiles.ts";
import { openJsonStore } from "../../../src/facts/json/jsonStore.ts";
import {
  type DalboFacts,
  FACTS,
  factIdSchema,
  factOfSchema,
  type FactType,
  fieldNameSchema,
} from "../../../src/facts/schema.ts";
import { agentSchema } from "../../../src/facts/sliceSchema.ts";
import type { KeptOf } from "../../../src/facts/store.ts";
import { JSONL_FS, storeFolderSchema } from "../../../src/facts/storeWhere.ts";
import { type Scenario, setStore } from "../../helpers/featureWorld.ts";
import { rootOf } from "../../helpers/jsonStoreHeld.ts";
import { storeOf } from "../../helpers/realDalbo.ts";

/**
 * slice-012c's verification: messages put in a scenario's store as a user would, by `facts import` of
 * an export holding them (cl-albo1 msg 459, 1), since no command here writes a slik. The store's own
 * export gives the repo, the version and its other rows; the messages' kinds are written in, each
 * kind's columns as this dalbo's schema has them; the store is emptied and built again from it. The
 * JSON store, which `facts import` can't build, has them kept through its own code (cl-albo1 msg 472).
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

/**
 * A kind's rows as the store keeps them, each field its schema names and the row doesn't left null: so
 * a field the build takes out, or adds as nullable, follows the schema (cl-albo1 msg 472).
 */
const keptOf = (type: FactType<DalboFacts>, rows: readonly CsvRow[]): KeptOf<DalboFacts>[] =>
  rows.map((row) => {
    const given = Object.fromEntries(row);
    const { id, author, ...fields } = given;
    const nulls = Object.fromEntries(Object.keys(FACTS[type].shape).map((name) => [name, null]));
    return {
      id: factIdSchema.parse(id),
      author: agentSchema.parse(author),
      fact: factOfSchema(FACTS).parse({ ...nulls, ...fields, type }),
    };
  });

/**
 * The JSON store's rows, where `facts import` can't build one (cl-rv1 msg 213): kept through dalbo's
 * own JSON store, on Node's files and lock, as a scratch store's are (cl-albo1 msg 472).
 */
const keptInJson = async (world: Scenario, rows: readonly KeptOf<DalboFacts>[]): Promise<void> => {
  const store = await openJsonStore(
    FACTS,
    {
      root: jsonRootSchema.parse(rootOf(world.folder)),
      lockFolder: storeFolderSchema.parse(storeOf(world.folder)),
    },
    { ops: nodeFileOps, lock: nodeLock, clock: nodeClock, said: () => {} },
    agentSchema.parse("devalbo"),
    null,
  );
  await store.keep(rows);
};

Given("the store holds these messages:", async (world: Scenario, table: DataTable) => {
  const { written, addressed } = messageRows(table);
  const json = [...keptOf("slikWritten", written), ...keptOf("slikAddressedTo", addressed)];
  if (setStore() !== JSONL_FS) await imported(world, written, addressed);
  if (setStore() === JSONL_FS || setStore() === "parity") await keptInJson(world, json);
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

// A message's rows are put in by `facts import`, which builds SQLite and Evolu alone (cl-rv1 msg 213): its
// scenarios run in those two sets until the JSON store's way is settled.
Before((world: Scenario) => {
  if (world.tagsMatch(["@sqlite-or-evolu"]) !== null && !["sqlite", "evolu"].includes(setStore())) {
    world.context.skip();
  }
  return Promise.resolve();
});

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

// slice-012c, A (cl-albo1 msg 463): the JSON store's claim brought up by `facts migrate`, or refused on a row the
// new schema can't read. Its old rows are a fixture written by `main`'s JSON store at `fddde93`, which the build's
// code can't write: `docs/dalbo/features/texts/json-log-*-before-slice-012c.jsonl`, a row a file.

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

Given(
  /^the JSON store's log holds (a slikAnswers|a slikWritten with replacesSlikId), written before slice-012c$/u,
  async (world: Scenario, row: string) => {
    const name = row === "a slikAnswers" ? "answers" : "replaces";
    const fixture = join(
      "..",
      "..",
      "docs",
      "dalbo",
      "features",
      "texts",
      `json-log-${name}-before-slice-012c.jsonl`,
    );
    const log = join(rootOf(world.folder), "store", "days", "2026-12-20.log.jsonl");
    await mkdir(dirname(log), { recursive: true });
    await writeFile(log, await readFile(fixture, "utf8"), { flag: "a" });
  },
);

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
