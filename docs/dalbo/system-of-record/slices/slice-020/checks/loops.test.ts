import { FACTS, type SliceId, sliceIdSchema, type SliceState, parentOf } from "dalbo-facts";
import { idOf, sliceAddedFact, stateSetFact } from "dalbo-facts/shared-test";
import { generated, type Random } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import type { WaitRows } from "../../../src/waits/waits.contract.ts";
import { loopOf, waitsOf } from "../../../src/waits/waits.ts";

/**
 * LOOP-01 (slice-020): what the refusal of a loop is for. With any links `LoopOf` lets in, every slice can start and
 * land in some order, by `WaitsOf`; each link it refuses would leave one that can't. No second walk over the same
 * edges: that could only agree with itself. A part lands on `main` here, since one that lands on its parent alone can
 * make a loop no row foretells (the contract, "A loop"). Written by cl-rv1 before the build.
 */

/** Each family as far down as three levels, and one with a purpose's part, whose only part it is. */
const FAMILIES: readonly (readonly SliceId[])[] = [
  ["slice-001", "slice-001a", "slice-001b", "slice-001a1", "slice-001a2"],
  ["slice-002", "slice-002a", "slice-002b"],
  ["slice-003", "slice-003.implementation"],
  ["slice-004"],
  ["slice-005"],
].map((ids) => ids.map((id) => sliceIdSchema.parse(id)));

const AUTHOR = "devalbo";
/** Each row a second after the one before, so what's latest is never in doubt. */
const timeOf = (at: number): string => new Date(Date.UTC(2026, 11, 23) + at * 1000).toISOString();
const stored = <F extends object>(fact: F) => ({
  ...fact,
  id: idOf(fact, AUTHOR),
  author: null,
});

const added = (slices: readonly SliceId[]): WaitRows => ({
  rowBlocked: [],
  rowUnblocked: [],
  sliceAdded: slices.map((sliceId, at) =>
    stored(sliceAddedFact({ sliceId, parentSliceId: parentOf(sliceId), atTime: timeOf(at) })),
  ),
  sliceStateSet: [],
  sliceStartedOnBranch: [],
  answered: new Set(),
});

const rowIn = (rows: WaitRows, slice: SliceId): string =>
  String(rows.sliceAdded.find(({ sliceId }) => sliceId === slice)?.id);

const linked = (rows: WaitRows, from: SliceId, to: SliceId): WaitRows => ({
  ...rows,
  rowBlocked: [
    ...rows.rowBlocked,
    stored({
      type: "rowBlocked" as const,
      ...FACTS.rowBlocked.parse({
        atTime: timeOf(1000 + rows.rowBlocked.length),
        blockedKind: "sliceAdded",
        blockedId: rowIn(rows, from),
        blockedByKind: "sliceAdded",
        blockedById: rowIn(rows, to),
        blockedBecause: null,
      }),
    }),
  ],
});

const set = (rows: WaitRows, sliceId: SliceId, sliceState: SliceState): WaitRows => ({
  ...rows,
  sliceStateSet: [
    ...rows.sliceStateSet,
    stored(stateSetFact({ sliceId, sliceState, atTime: timeOf(2000 + rows.sliceStateSet.length) })),
  ],
});

const isLanded = (rows: WaitRows, slice: SliceId): boolean =>
  rows.sliceStateSet.some(({ sliceId }) => sliceId === slice);
const partsLanded = (rows: WaitRows, slices: readonly SliceId[], slice: SliceId): boolean =>
  slices.every((one) => parentOf(one) !== slice || isLanded(rows, one));

/** The slices left that can never land, when each that can start does, and lands once its parts have. */
const stuck = (rows: WaitRows, slices: readonly SliceId[]): readonly SliceId[] => {
  const left = slices.filter((slice) => !isLanded(rows, slice));
  const next = left.find(
    (slice) =>
      partsLanded(rows, slices, slice) &&
      waitsOf(rows, slice).every(({ stands }) => stands === "met"),
  );
  return next === undefined ? left : stuck(set(rows, next, "landed-on-main"), slices);
};

/**
 * Landed, and each slice above whose parts have all landed with it: one left there, met by its parts and not landed
 * itself, would have a link to it refused though nothing waits for ever, which the contract allows.
 */
const landing = (rows: WaitRows, slices: readonly SliceId[], slice: SliceId): WaitRows => {
  const then = set(rows, slice, "landed-on-main");
  const above = parentOf(slice);
  return above !== null && partsLanded(then, slices, above) ? landing(then, slices, above) : then;
};

const pick = <T>(random: Random, from: readonly T[]): T => {
  const chosen = from[random.below(from.length)];
  if (chosen === undefined) throw new Error("picked from nothing");
  return chosen;
};

/** How often each side was seen, so neither passes by never being tried. */
const seen = { letIn: 0, refused: 0, landedFirst: 0 };

const linksTried = (random: Random): void => {
  const slices = FAMILIES.flat();
  let rows = added(slices);
  const story: string[] = [];
  for (let each = 0; each < 14; each += 1) {
    const [from, to] = [pick(random, slices), pick(random, slices)];
    // Now and then one lands early, started with a reason, its links still there.
    if (random.below(6) === 0 && partsLanded(rows, slices, from) && !isLanded(rows, from)) {
      rows = landing(rows, slices, from);
      story.push(`${from} lands`);
      seen.landedFirst += 1;
    } else if (!isLanded(rows, from)) {
      const loop = loopOf(rows, from, to);
      const then = linked(rows, from, to);
      story.push(`${from} to wait for ${to}: ${loop === null ? "let in" : "refused"}`);
      const never = stuck(then, slices);
      if (loop === null) {
        expect(never, `these can never land:\n${story.join("\n")}`).toEqual([]);
        rows = then;
        seen.letIn += 1;
      } else {
        expect(never, `refused, and every slice could land:\n${story.join("\n")}`).not.toEqual([]);
        seen.refused += 1;
      }
    }
  }
};

describe("LOOP-01: a link refused as a loop (slice-020)", () => {
  it("is one that would leave a slice that can never land, and no other is", () => {
    generated(300, linksTried);
    expect(Math.min(seen.letIn, seen.refused, seen.landedFirst)).toBeGreaterThan(100);
  });
});
