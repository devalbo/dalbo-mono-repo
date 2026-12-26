import { appendFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { type ShownWords, shownWords } from "dalbo-brands";
import { Given, Then } from "quickpickle";
import { expect } from "vitest";
import type { z } from "zod";
import { mustBe } from "#tests/helpers/older/mustBe.ts";
import type { Scenario } from "../../../helpers/featureWorld.ts";
import { loggedIn, logsOf } from "../../../helpers/jsonStoreHeld.ts";
import { rawRowOf } from "dalbo-facts/shared-test";
import { NAMING } from "../../../../src/facts/migrating/rewrite.ts";
import { agentSchema, FACT_TYPES, factIdSchema, factOfSchema, FACTS, JSONL_FS } from "dalbo-facts";
import { rowCountSchema } from "../../../helpers/sets/sets.contract.ts";
import { columnsOf } from "../../../../src/commands/store/export.ts";
import { csvRowsOf, csvTextSchema } from "../../../../src/facts/export/csv.ts";
import { filesOf } from "../../../../src/facts/export/zip.ts";
import { knownMigrations } from "../../../../src/facts/layout/migrations.ts";
import { DALBO_SQLITE } from "dalbo-store-sqlite";
import { exportedOf, olderTexts, textsOf, zipWith } from "../../../helpers/exportZips.ts";

/**
 * The steps slice-012c's part 3c adds (cl-vk7's, named at the hand-off): a JSON store holding the
 * sliks' rows as a dalbo before slice-012c wrote them, and what `facts migrate` rewrote them as
 * (R8; round 7, 21 and 22).
 */

const DAY = "2026-12-13";
/** What a row is written with, before anything has read it. */
type Raw = z.input<typeof factIdSchema>;
type Count = z.input<typeof rowCountSchema>;
type Fields = Parameters<typeof rawRowOf>[1];
/** A word of a step's sentence. */
type Said = ShownWords;

const at = (minute: Count) => `${DAY}T10:${String(minute).padStart(2, "0")}:00.000Z`;
const idOf = (letter: Raw) => letter.repeat(22);
const MIGRATION = "20261220162356_facts";

const written = (number: Count, replaces: Raw | null, minute: Count) =>
  rawRowOf("slikWritten", { slikNumber: number, replacesSlikId: replaces, atTime: at(minute) });

/** Message 1, then 2 replacing it, to cl-albo1, seen; cl-albo1's 3 answering it; and 2 accepted. */
const OLD: readonly (readonly [Raw, Raw, Raw, NonNullable<Fields>])[] = [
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
    // Once migrated, in this store alone: the seven made anew, the relation one held, and a label on each (slice-031d).
    world.rowsPutIn(JSONL_FS, rowCountSchema.parse(16));
  },
);

/**
 * An export as the dalbo before slice-012c wrote one, holding the old messages (R8; round 7, 24): its
 * kinds' files, at the version before slice-012c's, for no repo in particular.
 */
Given(
  /^(\S+\.zip) is an export from the version before slice-012c's, holding old messages: one replaced, addressed, seen, answered and accepted$/u,
  async (world: Scenario, zip: Said) => {
    const known = knownMigrations(DALBO_SQLITE.migrations);
    const before = known.findIndex(({ name }) => name === MIGRATION) - 1;
    const version = mustBe(known.at(before), shownWords(`migration before ${MIGRATION}`));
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
const zipped = async (
  file: Parameters<typeof readFile>[0],
): Promise<readonly Readonly<Record<PropertyKey, unknown>>[]> => {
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
const factsOf = async (world: Scenario, zip: Said | undefined) =>
  (zip ?? "") === ""
    ? (await loggedIn(world.folder)).map(({ fact }) => fact)
    : zipped(world.path(zip ?? ""));

Then(
  /^(?:in (\S+\.zip), )?the old (\w+) (\w) is now a (\w+)(?: of relation (\w+))?, labelled migrated by devalbo$/u,
  async (
    world: Scenario,
    zip: Said | undefined,
    kind: Said,
    letter: Said,
    now: Said,
    relation?: Said,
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

// cl-rv1's sentences for the logs are theirs, in `sliks/migrateSteps.ts` (msg 485; the
// reconciliation took them, planning 1.2); a zip's form stays here, the build's own.
Then(/^every id a row in (\S+\.zip) names is a row there$/u, async (world: Scenario, zip: Said) => {
  const facts = await factsOf(world, zip);
  const held = new Set(facts.map(({ id }) => id));
  const named = facts.flatMap((fact) =>
    [...NAMING].flatMap((name) => (typeof fact[name] === "string" ? [fact[name]] : [])),
  );
  expect(named.length).toBeGreaterThan(0);
  expect(named.filter((id) => !held.has(id))).toEqual([]);
});

// slice-012c, part 9: a message for `label` to label, brought in by `facts import` as no command
// writes one yet (Design 7); at this dalbo's version, for no repo in particular.
const FACT = factOfSchema(FACTS);

Given(
  /^(\S+\.zip) is an export holding cl-vk7's msg 181, to cl-rv1$/u,
  async (world: Scenario, zip: Said) => {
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
    const last = knownMigrations(DALBO_SQLITE.migrations).at(-1);
    const version = mustBe(last, shownWords("migration"));
    const bytes = await zipWith(textsOf(both), {
      repo: { id: null, name: "dalbo-mono-repo" },
      version,
    });
    await writeFile(world.path(zip), bytes);
  },
);
