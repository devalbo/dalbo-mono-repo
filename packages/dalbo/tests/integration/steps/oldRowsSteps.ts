import { appendFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import { Given, Then } from "quickpickle";
import { expect } from "vitest";
import type { Scenario } from "../../helpers/featureWorld.ts";
import { loggedIn, logsOf } from "../../helpers/jsonStoreHeld.ts";
import { rawRowOf } from "../../helpers/kindRows.ts";
import { NAMING } from "../../../src/facts/migrating/rewrite.ts";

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

Given("the JSON store holds a row of a kind no dalbo had", async (world: Scenario) => {
  const row = { ...rawRowOf("slikSeen", { atTime: at(9) }), type: "slikAsked" };
  await appended(world, [{ ...row, id: idOf("H"), author: "cl-vk7" }]);
});

Then(
  /^the old (\w+) (\w) is now a (\w+)(?: of relation (\w+))?, labelled migrated by devalbo$/u,
  async (world: Scenario, kind: string, letter: string, now: string, relation?: string) => {
    const facts = (await loggedIn(world.folder)).map(({ fact }) => fact);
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

Then("every id a row in its logs names is a row there", async (world: Scenario) => {
  const facts = (await loggedIn(world.folder)).map(({ fact }) => fact);
  const held = new Set(facts.map(({ id }) => id));
  const named = facts.flatMap((fact) =>
    [...NAMING].flatMap((name) => (typeof fact[name] === "string" ? [fact[name]] : [])),
  );
  expect(named.length).toBeGreaterThan(0);
  expect(named.filter((id) => !held.has(id))).toEqual([]);
});
