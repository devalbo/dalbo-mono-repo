import { appendFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { Given, Then } from "quickpickle";
import { expect } from "vitest";
import type { Scenario } from "../../helpers/featureWorld.ts";
import { loggedIn, logsOf } from "../../helpers/jsonStoreHeld.ts";
import { rawRowOf } from "../../helpers/kindRows.ts";
import { NAMING } from "../../../src/facts/migrating/rewrite.ts";
import { FACT_TYPES } from "../../../src/commands/factsCopy.ts";
import { columnsOf } from "../../../src/commands/store/export.ts";
import { csvRowsOf, csvTextSchema } from "../../../src/facts/export/csv.ts";
import { filesOf } from "../../../src/facts/export/zip.ts";
import { knownMigrations } from "../../../src/facts/layout/migrations.ts";
import { factIdSchema } from "../../../src/facts/schema.ts";
import { agentSchema } from "../../../src/facts/sliceSchema.ts";
import { DALBO_SQLITE } from "../../../src/facts/sqliteStore.ts";
import { exportedOf, olderTexts, textsOf, zipWith } from "../../helpers/exportZips.ts";
import { factOfSchema, FACTS } from "../../../src/facts/schema.ts";

/**
 * The steps slice-012c's part 3c adds (cl-vk7's, named at the hand-off): a JSON store holding the
 * sliks' rows as a dalbo before slice-012c wrote them, and what `facts migrate` rewrote them as
 * (R8; round 7, 21 and 22).
 */

const DAY = "2026-12-13";
const at = (minute: number) => `${DAY}T10:${String(minute).padStart(2, "0")}:00.000Z`;
const idOf = (letter: string) => letter.repeat(22);
const MIGRATION = "20261220162356_facts";

const written = (number: number, replaces: string | null, minute: number) =>
  rawRowOf("slikWritten", { slikNumber: number, replacesSlikId: replaces, atTime: at(minute) });

/** Message 1, then 2 replacing it, to cl-albo1, seen; cl-albo1's 3 answering it; and 2 accepted. */
const OLD: readonly (readonly [string, string, string, Record<string, unknown>])[] = [
  ["slikWritten", "A", "cl-vk7", written(1, null, 1)],
  ["slikWritten", "B", "cl-vk7", written(2, idOf("A"), 2)],
  [
    "slikAddressedTo",
    "C",
    "cl-vk7",
    rawRowOf("slikAddressedTo", { slikId: idOf("B"), atTime: at(2) }),
  ],
  ["slikSeen", "D", "cl-albo1", rawRowOf("slikSeen", { slikId: idOf("B"), atTime: at(3) })],
  ["slikWritten", "E", "cl-albo1", { ...written(3, null, 4), writtenByAgent: "cl-albo1" }],
  ["slikAnswers", "F", "cl-albo1", { atTime: at(4), slikId: idOf("E"), answersSlikId: idOf("B") }],
  [
    "rowLabelled",
    "G",
    "cl-albo1",
    {
      ...rawRowOf("rowLabelled"),
      atTime: at(5),
      aboutKind: "slikWritten",
      aboutId: idOf("B"),
      label: "accepted",
    },
  ],
];

/** Lines appended to the day's log, as a dalbo before slice-012c wrote them. */
const appended = async (world: Scenario, lines: readonly object[]): Promise<void> => {
  const days = join(logsOf(world.folder), "days");
  await mkdir(days, { recursive: true });
  const text = lines.map((line) => `${JSON.stringify(line)}\n`).join("");
  await appendFile(join(days, `${DAY}.log.jsonl`), text);
};

Given(
  "the JSON store holds old messages: one replaced, addressed, seen, answered and accepted",
  async (world: Scenario) => {
    await appended(
      world,
      OLD.map(([type, letter, author, fields]) => ({ ...fields, type, id: idOf(letter), author })),
    );
  },
);

/**
 * An export as the dalbo before slice-012c wrote one, holding the old messages (R8; round 7, 24): its
 * kinds' files, at the version before slice-012c's, for no repo in particular.
 */
Given(
  /^(\S+\.zip) is an export from the version before slice-012c's, holding old messages: one replaced, addressed, seen, answered and accepted$/u,
  async (world: Scenario, zip: string) => {
    const known = knownMigrations(DALBO_SQLITE.migrations);
    const version = known.at(known.findIndex(({ name }) => name === MIGRATION) - 1);
    const rows = OLD.map(([type, letter, author, fields]) => ({
      type,
      id: factIdSchema.parse(idOf(letter)),
      author: agentSchema.parse(author),
      fields,
    }));
    const bytes = await zipWith(olderTexts(rows), {
      repo: { id: null, name: "dalbo-mono-repo" },
      version,
    });
    await writeFile(world.path(zip), bytes);
  },
);

Given("the JSON store holds a row of a kind no dalbo had", async (world: Scenario) => {
  const row = { ...rawRowOf("slikSeen", { atTime: at(9) }), type: "slikAsked" };
  await appended(world, [{ ...row, id: idOf("H"), author: "cl-vk7" }]);
});

/** Every row a zip holds, each with its kind: its cells, as its CSV gives them. */
const zipped = async (file: string): Promise<readonly Readonly<Record<string, unknown>>[]> => {
  const read = filesOf(await readFile(file));
  if (read.is === "refused") throw new Error(read.why);
  return read.files.flatMap(({ name, bytes }) => {
    const type = FACT_TYPES.find((each) => `${each}.csv` === name);
    if (type === undefined) return [];
    const rows = csvRowsOf(csvTextSchema.parse(new TextDecoder().decode(bytes)), columnsOf(type));
    if (rows.is === "refused") throw new Error(rows.why);
    return rows.rows.map((cells) => ({ ...Object.fromEntries(cells), type }));
  });
};

/** The rows the step reads: a zip's, named, or the JSON store's logs'. */
const factsOf = async (world: Scenario, zip: string | undefined) =>
  (zip ?? "") === ""
    ? (await loggedIn(world.folder)).map(({ fact }) => fact)
    : zipped(world.path(zip ?? ""));

Then(
  /^(?:in (\S+\.zip), )?the old (\w+) (\w) is now a (\w+)(?: of relation (\w+))?, labelled migrated by devalbo$/u,
  async (
    world: Scenario,
    zip: string | undefined,
    kind: string,
    letter: string,
    now: string,
    relation?: string,
  ) => {
    const facts = await factsOf(world, zip);
    const because = `${kind} ${idOf(letter)}, rewritten by ${MIGRATION}`;
    const labels = facts.filter(
      (fact) =>
        fact.type === "rowLabelled" &&
        fact["label"] === "migrated" &&
        fact.author === "devalbo" &&
        fact["labelledBecause"] === because,
    );
    const made = facts.filter(({ id }) => labels.some((label) => label["aboutId"] === id));
    const found = made.filter(
      (fact) => fact.type === now && ((relation ?? "") === "" || fact["relation"] === relation),
    );
    expect(found, JSON.stringify(made)).toHaveLength(1);
  },
);

// cl-rv1's sentences (msg 485, contract), defined here until the reconciliation takes theirs.
Then("no row in its logs carries replacesSlikId or is a slikAnswers", async (world: Scenario) => {
  const facts = (await loggedIn(world.folder)).map(({ fact }) => fact);
  const old = facts.filter(
    (fact) =>
      fact.type === "slikAnswers" || (fact.type === "slikWritten" && "replacesSlikId" in fact),
  );
  expect(old).toEqual([]);
});

Then(
  /^every id a row in (?:its logs|(\S+\.zip)) names is a row there$/u,
  async (world: Scenario, zip?: string) => {
    const facts = await factsOf(world, zip);
    const held = new Set(facts.map(({ id }) => id));
    const named = facts.flatMap((fact) =>
      [...NAMING].flatMap((name) => (typeof fact[name] === "string" ? [fact[name]] : [])),
    );
    expect(named.length).toBeGreaterThan(0);
    expect(named.filter((id) => !held.has(id))).toEqual([]);
  },
);

// slice-012c, part 9: a message for `label` to label, brought in by `facts import` as no command
// writes one yet (Design 7); at this dalbo's version, for no repo in particular.
const FACT = factOfSchema(FACTS);

Given(
  /^(\S+\.zip) is an export holding cl-vk7's msg 181, to cl-rv1$/u,
  async (world: Scenario, zip: string) => {
    const vk7 = agentSchema.parse("cl-vk7");
    const message = FACT.parse({
      type: "slikWritten",
      ...rawRowOf("slikWritten", { slikNumber: 181, atTime: at(1) }),
    });
    const exported = await exportedOf([{ fact: message, author: vk7 }]);
    const id = textsOf(exported)["slikWritten.csv"]?.split("\r\n")[1]?.split(",")[0] ?? "";
    const to = FACT.parse({
      type: "slikAddressedTo",
      ...rawRowOf("slikAddressedTo", { slikId: id, toAgent: "cl-rv1", atTime: at(2) }),
    });
    const both = await exportedOf([
      { fact: message, author: vk7 },
      { fact: to, author: vk7 },
    ]);
    const version = knownMigrations(DALBO_SQLITE.migrations).at(-1);
    const bytes = await zipWith(textsOf(both), {
      repo: { id: null, name: "dalbo-mono-repo" },
      version,
    });
    await writeFile(world.path(zip), bytes);
  },
);
