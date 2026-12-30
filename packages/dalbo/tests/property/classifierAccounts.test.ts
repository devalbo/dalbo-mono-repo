import type { z } from "zod";
import { describe, expect, it } from "vitest";
import {
  type Kinds,
  versionOneIdOf,
  type FactId,
  blobSchema,
  timestampSchema,
  type Agent,
  type factTypeNameSchema,
  agentSchema,
  repoSchema,
} from "dalbo-facts";
import {
  type Classified,
  type ClassifyWith,
  classify,
  type OldRows,
} from "#src/facts/migrating/classify.ts";
import { readNote } from "#src/facts/migrating/notes.ts";
import { generatedAsync, type Random } from "dalbo-vitest-preset";
import { REPO_ID } from "dalbo-facts/shared-test";
import {
  v1SliceFact,
  v1SliceStartedFact,
  v1SliceUpdateFact,
} from "#tests/helpers/older/v1Facts.ts";

/**
 * P4 (cl-rv1's verification of slice-003a2a; migration.md 2, "What becomes what"): the classifier
 * accounts for every old row. Over generated version-1 rows of each kind, by several authors, with
 * notes it reads, notes it doesn't and none: every old row is named in what it became, its first new
 * row keeping its id and author; a slice becomes one `sliceAdded`, a start one `sliceStartedOnBranch`,
 * an update one row for each of its state and owner; each label is on a row made here, signed by
 * whoever runs the migration; the notes not read are those that give no label; no row is made twice
 * and none from nothing.
 */

const AUTHORS = ["devalbo", "cl-albo1", "cl-vk7"].map((name) => agentSchema.parse(name));
const MIGRATOR = agentSchema.parse("devalbo");
const STATES = ["planned", "backlog", "building", "dropped"];
const NOTES = [
  "picked up",
  "landed at abc1234",
  "parked: for later",
  "held on a dependency not yet on main",
  "something else said",
  "folded into slice-002",
];

const GIVEN: ClassifyWith = {
  repo: { id: REPO_ID, name: repoSchema.parse("dalbo-mono-repo") },
  labelsBlob: blobSchema.parse("0123456789abcdef0123456789abcdef01234567"),
  by: MIGRATOR,
  at: timestampSchema.parse("2026-12-14T09:00:00.000Z"),
};

const pick = <T>(random: Random, from: readonly T[]): T => {
  const chosen = from[random.below(from.length)];
  if (chosen === undefined) throw new Error("picked from nothing");
  return chosen;
};

/** A time on 2026-12-06, to the millisecond, the `n`th apart from every other. */
const timeOf = (random: Random, n: Parameters<Random["below"]>[0]) =>
  new Date(Date.UTC(2026, 11, 6, 1, 0, n, random.below(1000))).toISOString();

/** A version-1 fact as its store lists it: its id version 1's way, and its author. */
const stored = async <F extends Readonly<Record<"type", z.input<typeof factTypeNameSchema>>>>(
  { type, ...fields }: F,
  author: Agent,
) => ({
  ...fields,
  id: await versionOneIdOf({ type, ...fields }),
  author,
});

const someOld = async (random: Random): Promise<OldRows> => {
  const names = Array.from(
    { length: 1 + random.below(4) },
    (_, at) => `slice-${String(at + 1).padStart(3, "0")}`,
  );
  const slice = await Promise.all(
    names.map((name, at) =>
      stored(
        v1SliceFact({ slice: name, name: `named ${name}`, at: timeOf(random, at) }),
        pick(random, AUTHORS),
      ),
    ),
  );
  const sliceStarted = await Promise.all(
    names
      .filter(() => random.below(2) === 0)
      .map((name, at) =>
        stored(
          v1SliceStartedFact({
            slice: name,
            branch: `${name}-branch`,
            at: timeOf(random, 50 + at),
          }),
          pick(random, AUTHORS),
        ),
      ),
  );
  const sliceUpdate = await Promise.all(
    Array.from({ length: random.below(8) }, (_, at) => {
      const which = random.below(3);
      return stored(
        v1SliceUpdateFact({
          slice: pick(random, names),
          state: which === 1 ? null : pick(random, STATES),
          owner: which === 0 ? null : pick(random, AUTHORS),
          note: random.below(3) === 0 ? null : pick(random, NOTES),
          at: timeOf(random, 100 + at),
        }),
        pick(random, AUTHORS),
      );
    }),
  );
  return { slice, sliceUpdate, sliceStarted };
};

/** What an old row is to become: each kind by its author, then a label by the migrator. */
type Becomes = readonly (readonly [keyof Kinds, Agent | null])[];

/** A label, by the migrator, when the note's words give one. */
const labelled = (note: Parameters<typeof readNote>[0] | null): Becomes =>
  note !== null && readNote(note) !== null ? [["rowLabelled", MIGRATOR]] : [];

/** One row of `kind` by `author`, where the old row says it. */
const becoming = (kind: keyof Kinds, author: Agent | null, is: boolean): Becomes =>
  is ? [[kind, author]] : [];

/** An old row's id, and what it's to become. */
interface Expected {
  readonly id: FactId;
  readonly kinds: Becomes;
}

const expectedOf = (old: OldRows): readonly Expected[] => [
  ...old.slice.map(({ id, author }) => ({ id, kinds: becoming("sliceAdded", author, true) })),
  ...old.sliceStarted.map(({ id, author }) => ({
    id,
    kinds: becoming("sliceStartedOnBranch", author, true),
  })),
  ...old.sliceUpdate.map(({ id, author, state, owner, note }) => ({
    id,
    kinds: [
      ...becoming("sliceStateSet", author, state !== null),
      ...becoming("sliceOwnerSet", author, owner !== null),
      ...labelled(note),
    ],
  })),
];

type AllClassified = Extract<Classified, Readonly<Record<"is", "classified">>>;

/** The classified rows, each old row's held to what it's to become; none made twice or from nothing. */
const heldToOld = (old: OldRows, result: AllClassified): void => {
  const byId = new Map(result.rows.map((row) => [row.id, row]));
  expect(byId.size, "no row made twice").toBe(result.rows.length);
  const expected = expectedOf(old);
  expect([...result.from.keys()].toSorted()).toStrictEqual(expected.map(({ id }) => id).toSorted());
  const made = new Set<FactId>();
  for (const { id, kinds } of expected) {
    const became = result.from.get(id) ?? [];
    expect(became[0], `${id} keeps its id`).toBe(id);
    const rows = became.map((each) => byId.get(each));
    expect(
      rows.map((each) => [each?.fact.type, each?.author]),
      id,
    ).toStrictEqual(kinds);
    for (const each of rows) {
      if (each?.fact.type === "rowLabelled") {
        expect(each.fact.aboutId, `${id}'s label on its first row`).toBe(id);
      }
    }
    for (const each of became) made.add(each);
  }
  expect(made.size, "none from nothing").toBe(result.rows.length);
};

/** The notes nothing was read in: every update's note its words give no label for. */
const notReadOf = (old: OldRows): readonly FactId[] =>
  old.sliceUpdate
    .filter(({ note }) => note !== null && readNote(note) === null)
    .map(({ id }) => id)
    .toSorted();

const classified = async (old: OldRows): Promise<AllClassified> => {
  const result = await classify(old, GIVEN);
  if (result.is === "refused") throw new Error(`refused ${result.id}: ${result.why}`);
  return result;
};

describe("P4: the classifier accounts for every old row (slice-003a2a, migration.md 2)", () => {
  it("every old row named in what it became; nothing made twice or from nothing", async () => {
    // Act, Assert
    await generatedAsync(200, async (random) => {
      const old = await someOld(random);
      const result = await classified(old);
      heldToOld(old, result);
      expect([...result.notRead].toSorted()).toStrictEqual(notReadOf(old));
    });
  });
});
