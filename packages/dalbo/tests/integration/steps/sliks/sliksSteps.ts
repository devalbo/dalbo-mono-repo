import { readFile, rm, writeFile } from "node:fs/promises";
import { counted, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { errorCodeSchema } from "#src/commands/result.ts";
import {
  reading,
  saidMessageSchema,
  saidSchema,
  wordsOf,
} from "#tests/integration/steps/reading.ts";
import { withoutCommandsRan } from "#tests/helpers/scenarioOutput.ts";
import { type DataTable, Given, Then } from "quickpickle";
import { expect } from "vitest";
import { columnsOf } from "#src/commands/store/export.ts";
import { type CsvRow, csvOf } from "#src/facts/export/csv.ts";
import {
  type Counted,
  MANIFEST,
  manifestFileOf,
  manifestSchema,
} from "#src/facts/export/manifest.ts";
import { filesOf, type ZipName, zipNameSchema, zipOf } from "#src/facts/export/zip.ts";
import {
  agentSchema,
  type DalboFacts,
  type FactId,
  factIdSchema,
  type FactType,
  fieldNameSchema,
  type FieldValue,
  labelSchema,
  type Timestamp,
  timestampSchema,
} from "dalbo-facts";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { commandSchema, type FeatureCommand } from "#tests/helpers/featureWords.ts";
import { rootOf } from "#tests/helpers/jsonStoreHeld.ts";
import { storeOf } from "#tests/helpers/realDalbo.ts";

/**
 * slice-012c's verification: messages put in a scenario's store as a user would, by `facts import` of
 * an export holding them (cl-albo1 msg 459, 1), since no command here writes a slik. The store's own
 * export gives the repo, the version and its other rows; the messages' kinds are written in, each
 * kind's columns as this dalbo's schema has them; the store is emptied and built again from it, every
 * store of the set's, the JSON store's too (R9, cl-albo1 msg 477).
 */

/** A message's reference, `cl-vk7/181`: its writer and its number. */
const MESSAGE = /^([a-z][\w-]*)\/(\d+)$/u;

const placeSchema = counted("a message's place in its table, from 0", z.int().nonnegative());
type Place = Inferred<typeof placeSchema>;

/** The row id of a scenario's message, or of the one to its `to`-th agent: 16 bytes as base64url, as Evolu's ids are, its last digit `A`. */
const idOf = (at: Place, to: Place | null = null): FactId => {
  const kind = to === null ? `slik${String(at)}` : `to${String(at)}n${String(to)}`;
  return factIdSchema.parse(`${kind.padEnd(21, "A").slice(0, 21)}A`);
};

/** A message's time: a second apart, in order. */
const timeOf = (at: Place): Timestamp =>
  timestampSchema.parse(new Date(Date.UTC(2026, 11, 20, 14, 0, at)).toISOString());

const REPO = "0123456789ab";

/** A row's cells, by the names its columns have. */
type Cells = Readonly<Record<z.input<typeof fieldNameSchema>, FieldValue>>;

const cells = (row: Cells): CsvRow =>
  new Map(Object.entries(row).map(([name, value]) => [fieldNameSchema.parse(name), value]));

/** A kind's file of these rows, every other column of the schema's left empty. */
const kindFile = (type: FactType<DalboFacts>, rows: readonly CsvRow[]): Counted => ({
  name: zipNameSchema.parse(`${type}.csv`),
  bytes: new TextEncoder().encode(csvOf(columnsOf(type), rows)),
  rows: rows.length,
});

/**
 * A scenario's messages as the two kinds' rows: each written, and to each agent it's addressed to; each at its `at`
 * where the table gives one (slice-012f's C7, a message held as its file has it), else a time of its own.
 */
const messageRows = (table: DataTable): { written: CsvRow[]; addressed: CsvRow[] } => {
  const written: CsvRow[] = [];
  const addressed: CsvRow[] = [];
  for (const [at, { message = "", to = "", text = "", at: given }] of table.hashes().entries()) {
    const time = given === undefined || given === "" ? timeOf(at) : given;
    const [, writer = "", number = "0"] = MESSAGE.exec(message) ?? [];
    const slikId = idOf(at);
    written.push(
      cells({
        id: slikId,
        author: writer,
        repoId: REPO,
        atTime: time,
        writtenByAgent: writer,
        slikNumber: Number(number),
        slikText: text,
      }),
    );
    for (const [each, agent] of to.split(", ").entries()) {
      addressed.push(
        cells({
          id: idOf(at, each),
          author: writer,
          atTime: time,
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

/**
 * `facts import` of `zip` into the set's store, given as `init` is given it: `DALBO_STORE` its word, and the JSON
 * store's root where it has one (item 166, (a); cl-albo1 msg 499).
 */
export const importOf = (world: Scenario, zip: ZipName): FeatureCommand => {
  const [, store = "", , root] = world.initStore().split(" ");
  const where = root === undefined ? "" : ` --root ${root}`;
  return commandSchema.parse(
    `DALBO_STORE=${store} pnpm dalbo facts import ${zip}${where} --author devalbo`,
  );
};

/** SQLite's and Evolu's rows: the store exported, the messages written into its zip, built again from it. */
const imported = async (
  world: Scenario,
  written: readonly CsvRow[],
  addressed: readonly CsvRow[],
): Promise<void> => {
  await world.setUp("pnpm dalbo facts export base.zip --author devalbo");
  const contents = await readFile(world.path("base.zip"));
  const read = filesOf(contents);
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
  const built = await world.run(importOf(world, zipNameSchema.parse("messages.zip")));
  if (built.code !== 0)
    throw new Error(`the messages weren't imported: ${built.stderr}${built.stdout}`);
};

Given(
  /^(\S+) has said (\S+)(?: because "([^"]+)")? to (\S+)$/u,
  reading(
    wordsOf([agentSchema, labelSchema, saidSchema.nullable(), saidMessageSchema]),
    async (world, agent, label, because, message) => {
      // A group left unmatched comes as null: with no because, no --reason at all.
      const why = because === null ? "" : ` --reason "${because}"`;
      await world.setUp(`pnpm dalbo label ${message} ${label}${why} --author ${agent}`);
    },
  ),
);

// A line `label` says, whole, on stdout, after dalbo's `dalbo: ` where it puts one (cl-albo1 msgs 516 and 521: a
// refusal with no output of its own prints where dalbo's words go); `…` is one character or more within the line, as in
// `it prints:`.
Then(
  /^it says "(.+)"$/u,
  reading(wordsOf([saidSchema]), (world, said) => {
    const itself = said.replaceAll(/[\\^$.*+?()[\]{}|/]/gu, String.raw`\$&`);
    const pattern = new RegExp(`^(dalbo: )?${itself.replaceAll("…", ".+")}$`, "u");
    const lines = world.ran.stdout.split("\n");
    expect(
      lines.some((line) => pattern.test(line)),
      `${said}\n${lines.join("\n")}`,
    ).toBe(true);
  }),
);

// A refusal by its code (G1, the reconciliation): exit 2, its first line `dalbo: <CODE>: …` on stdout (msg 521), and,
// given `naming`, the thing it names among stdout's words. Quickpickle gives an absent group as null.
Then(
  /^it refuses, ([A-Z_]+)(?:, naming (\S+))?$/u,
  reading(wordsOf([errorCodeSchema, saidSchema.nullable()]), (world, code, thing) => {
    const [first = ""] = withoutCommandsRan(world.ran.stdout).split("\n");
    expect({ code: world.ran.code, first: first.startsWith(`dalbo: ${code}: `) }).toStrictEqual({
      code: 2,
      first: true,
    });
    if (thing !== null) expect(world.ran.stdout).toContain(thing);
  }),
);
