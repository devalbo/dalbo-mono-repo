import { readFile, rm, writeFile } from "node:fs/promises";
import { withoutCommandsRan } from "../../../helpers/scenarioOutput.ts";
import { type DataTable, Given, Then } from "quickpickle";
import { expect } from "vitest";
import { columnsOf } from "../../../../src/commands/store/export.ts";
import { type CsvRow, csvOf } from "../../../../src/facts/export/csv.ts";
import { MANIFEST, manifestFileOf, manifestSchema } from "../../../../src/facts/export/manifest.ts";
import { filesOf, type ZipFile, zipNameSchema, zipOf } from "../../../../src/facts/export/zip.ts";
import { type DalboFacts, type FactType, fieldNameSchema } from "../../../../src/facts/schema.ts";
import type { Scenario } from "../../../helpers/featureWorld.ts";
import { rootOf } from "../../../helpers/jsonStoreHeld.ts";
import { storeOf } from "../../../helpers/realDalbo.ts";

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
    const slikId = idOf("slik", at);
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
          id: idOf(`to${String(at)}n`, each),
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
export const importOf = (world: Scenario, zip: string): string => {
  const [, store = "", , root] = world.initStore().split(" ");
  const where = root === undefined ? "" : ` --root ${root}`;
  return `DALBO_STORE=${store} pnpm dalbo facts import ${zip}${where} --author devalbo`;
};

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
  const built = await world.run(importOf(world, "messages.zip"));
  if (built.code !== 0)
    throw new Error(`the messages weren't imported: ${built.stderr}${built.stdout}`);
};

Given(
  /^(\S+) has said (\S+)(?: because "([^"]+)")? to (\S+)$/u,
  async (
    world: Scenario,
    agent: string,
    label: string,
    because: string | null | undefined,
    message: string,
  ) => {
    // A group left unmatched comes as null: with no because, no --reason at all.
    const why = because === null || because === undefined ? "" : ` --reason "${because}"`;
    await world.setUp(`pnpm dalbo label ${message} ${label}${why} --author ${agent}`);
  },
);

// A line `label` says, whole, on stdout, after dalbo's `dalbo: ` where it puts one (cl-albo1 msgs 516 and 521: a
// refusal with no output of its own prints where dalbo's words go); `…` is one character or more within the line, as in
// `it prints:`.
Then(/^it says "(.+)"$/u, (world: Scenario, said: string) => {
  const pattern = new RegExp(
    `^(dalbo: )?${said.replaceAll(/[\\^$.*+?()[\]{}|/]/gu, String.raw`\$&`).replaceAll("…", ".+")}$`,
    "u",
  );
  const lines = world.ran.stdout.split("\n");
  expect(
    lines.some((line) => pattern.test(line)),
    `${said}\n${lines.join("\n")}`,
  ).toBe(true);
});

// A refusal by its code (G1, the reconciliation): exit 2, its first line `dalbo: <CODE>: …` on stdout (msg 521), and,
// given `naming`, the thing it names among stdout's words. Quickpickle gives an absent group as null.
Then(
  /^it refuses, ([A-Z_]+)(?:, naming (\S+))?$/u,
  (world: Scenario, code: string, thing: string | null) => {
    const [first = ""] = withoutCommandsRan(world.ran.stdout).split("\n");
    expect({ code: world.ran.code, first: first.startsWith(`dalbo: ${code}: `) }).toEqual({
      code: 2,
      first: true,
    });
    if (thing !== null) expect(world.ran.stdout).toContain(thing);
  },
);
