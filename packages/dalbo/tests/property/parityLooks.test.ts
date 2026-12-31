import { describe, expect, it } from "vitest";
import { generatedAsync, type Random } from "dalbo-vitest-preset";
import { StoreParityError } from "dalbo-store-interface";
import type { DalboFacts, FactId, FactOf } from "dalbo-facts";
import { ownerSetFact, sliceAddedFact, stateSetFact } from "dalbo-facts/shared-test";
import { partsInMemory } from "#tests/helpers/across/partsInMemory.ts";
import { endsWithin, turnsGone } from "#tests/helpers/across/turns.ts";

/**
 * P-ORDER (slice-033, its contract's cases 6 to 8, 14, 16 and 20; cl-rv1's verification): whatever order
 * lists, a command's `exclusive` and other writers' rows come in, a list gives every row landed before
 * it began, says `STORE_PARITY` only of a kind with a row truly missing, and ends. A row lands whole,
 * under the lock, so none is partway in while `exclusive` is held (C14). No list is made inside an `exclusive`: a command
 * has no way to since slice-033c, whose Design 5 gives it the rows it decides by.
 */

type Kind = "sliceAdded" | "sliceStateSet" | "sliceOwnerSet";
const KINDS: readonly Kind[] = ["sliceAdded", "sliceStateSet", "sliceOwnerSet"];
type Slice = ReturnType<typeof sliceAddedFact>["sliceId"];
type Whole = ReturnType<Random["below"]>;
const sliceAt = (n: Whole): Slice =>
  sliceAddedFact({ sliceId: `slice-${String(n).padStart(3, "0")}` }).sliceId;
const factOf = (kind: Kind, n: Whole): FactOf<DalboFacts> =>
  ({
    sliceAdded: sliceAddedFact({ sliceId: sliceAt(n) }),
    sliceStateSet: stateSetFact({ sliceId: sliceAt(n) }),
    sliceOwnerSet: ownerSetFact({ sliceId: sliceAt(n) }),
  })[kind];

type Gave =
  | { readonly is: "rows"; readonly slices: readonly Slice[] }
  | { readonly is: "parity"; readonly missing: readonly FactId[] };

/** What one list gave, and what had landed as it began. */
interface Listed {
  readonly kind: Kind;
  readonly before: readonly Slice[];
  readonly gave: Gave;
}

const pick = (random: Random): Kind => KINDS[random.below(KINDS.length)] ?? "sliceAdded";

type Stores = ReturnType<typeof partsInMemory>;
type Landed = Record<Kind, readonly Slice[]>;

/** One list of `kind`, with what had landed as it began. */
const listingOver =
  (parity: Stores["parity"], landed: Landed) =>
  async (kind: Kind): Promise<Listed> => {
    const before = [...landed[kind]];
    try {
      const rows = await parity.list(kind);
      return { kind, before, gave: { is: "rows", slices: rows.map(({ sliceId }) => sliceId) } };
    } catch (error) {
      if (!(error instanceof StoreParityError)) throw error;
      const missing = error.gaps.map(({ id }) => id);
      return { kind, before, gave: { is: "parity", missing } };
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
    const said = gave.is === "parity" ? new Set(gave.missing) : gave;
    expect(said, kind).toStrictEqual(new Set([missing]));
    return;
  }
  if (gave.is === "parity") {
    throw new Error(`${kind}: nothing is missing, and it said ${gave.missing.join(", ")}`);
  }
  expect(before.filter((slice) => !gave.slices.includes(slice))).toStrictEqual([]);
  expect(gave.slices.filter((slice) => !landed[kind].includes(slice))).toStrictEqual([]);
};

/** A command's `exclusive`, held for a while; and a list as it's let go. */
const bodyOver = async (
  random: Random,
  parity: Stores["parity"],
  listing: (kind: Kind) => Promise<Listed>,
): Promise<Listed> => {
  await turnsGone(random.below(6));
  await parity.exclusive(() => turnsGone(random.below(12)));
  return listing(pick(random));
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
    const id = await strand(factOf(kind, 99));
    stranded.set(kind, id);
  }
  const listing = listingOver(parity, landed);
  const outside = Array.from({ length: 1 + random.below(4) }, async () => {
    await turnsGone(random.below(12));
    const listed = await listing(pick(random));
    return [listed];
  });
  const landings = Array.from({ length: random.below(6) }, async (_, n) => {
    const kind = pick(random);
    await turnsGone(random.below(12));
    await land(factOf(kind, n + 1), pause);
    landed[kind] = [...landed[kind], sliceAt(n + 1)];
  });
  // None, one, or two: never at once (C13), the second often begun while a list from the first's time still looks (C21).
  const bodies = async (): Promise<readonly Listed[]> => {
    const all: Listed[] = [];
    for (const _ of Array.from({ length: random.below(3) }).keys()) {
      const listed = await bodyOver(random, parity, listing);
      all.push(listed);
    }
    return all;
  };
  const all = await endsWithin(5000, Promise.all([...outside, bodies()]));
  await Promise.all(landings);
  for (const listed of all.flat()) judge(listed, stranded, landed);
};

describe("the stores' lists beside other writers (slice-033)", () => {
  it(
    "P-ORDER: in any order, a list is given, or says what's truly missing, and ends",
    { timeout: 60_000 },
    async () => {
      // Act, Assert
      expect.hasAssertions();
      await generatedAsync(300, story);
    },
  );
});
