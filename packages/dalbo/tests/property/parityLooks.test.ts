import { expect, it } from "vitest";
import { generatedAsync, type Random } from "dalbo-vitest-preset";
import { StoreParityError } from "../../src/facts/parity/gaps.ts";
import type { DalboFacts, FactId, FactOf } from "dalbo-facts";
import { ownerSetFact, sliceAddedFact, stateSetFact } from "dalbo-facts/shared-test";
import { partsInMemory } from "../helpers/across/partsInMemory.ts";
import { endsWithin, turnsGone } from "../helpers/across/turns.ts";

/**
 * P-ORDER (slice-033, its contract's cases 6 to 8, 14, 16 and 20; cl-rv1's verification): whatever order
 * lists, a command's `exclusive` and other writers' rows come in, a list gives every row landed before
 * it began, says `STORE_PARITY` only of a kind with a row truly missing, and ends. A row lands whole,
 * under the lock, so none is partway in while `exclusive` is held (C14).
 */

const KINDS = ["sliceAdded", "sliceStateSet", "sliceOwnerSet"] as const;
type Kind = (typeof KINDS)[number];
type Slice = ReturnType<typeof sliceAddedFact>["sliceId"];
type Whole = ReturnType<Random["below"]>;
const SLICE = (n: Whole): Slice =>
  sliceAddedFact({ sliceId: `slice-${String(n).padStart(3, "0")}` }).sliceId;
const factOf = (kind: Kind, n: Whole): FactOf<DalboFacts> =>
  ({
    sliceAdded: sliceAddedFact({ sliceId: SLICE(n) }),
    sliceStateSet: stateSetFact({ sliceId: SLICE(n) }),
    sliceOwnerSet: ownerSetFact({ sliceId: SLICE(n) }),
  })[kind];

/** What one list gave, and what had landed as it began. */
interface Listed {
  readonly kind: Kind;
  readonly before: readonly Slice[];
  readonly gave: readonly Slice[] | { readonly missing: readonly FactId[] };
}

const pick = (random: Random): Kind => KINDS[random.below(KINDS.length)] ?? "sliceAdded";

type Stores = ReturnType<typeof partsInMemory>;
type Landed = Record<Kind, Slice[]>;

/** One list of `kind`, with what had landed as it began. */
const listingOver =
  (parity: Stores["parity"], landed: Landed) =>
  async (kind: Kind): Promise<Listed> => {
    const before = [...landed[kind]];
    try {
      const rows = await parity.list(kind);
      return { kind, before, gave: rows.map(({ sliceId }) => sliceId) };
    } catch (error) {
      if (!(error instanceof StoreParityError)) throw error;
      return { kind, before, gave: { missing: error.gaps.map(({ id }) => id) } };
    }
  };

/** What a list may give: the row truly missing, or every row landed before it began and none that never did. */
const judge = (
  { kind, before, gave }: Listed,
  stranded: ReadonlyMap<Kind, FactId>,
  landed: Landed,
): void => {
  const missing = stranded.get(kind);
  if (missing !== undefined) {
    expect("missing" in gave ? new Set(gave.missing) : gave, kind).toEqual(new Set([missing]));
    return;
  }
  if ("missing" in gave) {
    throw new Error(`${kind}: nothing is missing, and it said ${gave.missing.join(", ")}`);
  }
  expect(before.filter((slice) => !gave.includes(slice))).toEqual([]);
  expect(gave.filter((slice) => !landed[kind].includes(slice))).toEqual([]);
};

/** A command's own lists, one after another inside its `exclusive`. */
const bodyOver = async (
  random: Random,
  parity: Stores["parity"],
  listing: (kind: Kind) => Promise<Listed>,
): Promise<readonly Listed[]> => {
  await turnsGone(random.below(6));
  return parity.exclusive(async () => {
    const inside: Listed[] = [];
    for (let each = random.below(3); each > 0; each -= 1) {
      inside.push(await listing(pick(random)));
      await turnsGone(random.below(4));
    }
    return inside;
  });
};

const story = async (random: Random): Promise<void> => {
  const pause = (): Promise<void> => turnsGone(random.below(4));
  const { parity, land, strand } = partsInMemory(random.below(2) === 0 ? "pair" : "trio", {
    pause,
  });
  const landed: Landed = { sliceAdded: [], sliceStateSet: [], sliceOwnerSet: [] };
  const stranded = new Map<Kind, FactId>();
  if (random.below(3) === 0) {
    const kind = pick(random);
    stranded.set(kind, await strand(factOf(kind, 99)));
  }
  const listing = listingOver(parity, landed);
  const outside = Array.from({ length: 1 + random.below(4) }, async () => {
    await turnsGone(random.below(12));
    return [await listing(pick(random))];
  });
  const landings = Array.from({ length: random.below(6) }, async (_, n) => {
    const kind = pick(random);
    await turnsGone(random.below(12));
    await land(factOf(kind, n + 1), pause);
    landed[kind].push(SLICE(n + 1));
  });
  // None, one, or two: never at once (C13), the second often begun while a list from the first's time still looks (C21).
  const bodies = async (): Promise<readonly Listed[]> => {
    const all: Listed[] = [];
    for (let each = random.below(3); each > 0; each -= 1) {
      all.push(...(await bodyOver(random, parity, listing)));
    }
    return all;
  };
  const all = await endsWithin(5000, Promise.all([...outside, bodies()]));
  await Promise.all(landings);
  for (const listed of all.flat()) judge(listed, stranded, landed);
};

it(
  "P-ORDER: in any order, a list is given, or says what's truly missing, and ends",
  { timeout: 60_000 },
  async () => {
    await generatedAsync(300, story);
  },
);
