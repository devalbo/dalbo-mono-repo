import type { Random } from "dalbo-vitest-preset";
import {
  FACT_TYPES,
  type DalboFacts,
  agentSchema,
  type FactId,
  factIdSchema,
  type FactType,
  type KeptOf,
  type Timestamp,
  timestampSchema,
} from "dalbo-facts";
import type { z } from "zod";
import type { PageRow } from "dalbo-store-interface";
import { idOf, factOf } from "dalbo-facts/shared-test";

/**
 * Rows by a seed, of every kind (slice-033b, P-PAGES): slices and messages few enough that rows meet on a page, and some
 * naming a slice or a message that isn't among them.
 */

const AGENTS = ["cl-vk7", "cl-rv1", "devalbo"];
const SLICES = ["slice-001", "slice-001a", "slice-001.verification", "slice-002", "slice-010"];
const LABELS = ["accepted", "questioned", "nit"];

export const pick = <T>(random: Random, from: readonly [T, ...T[]] | readonly T[]): T => {
  const picked = from[random.below(from.length)];
  if (picked === undefined) throw new Error("picked from nothing");
  return picked;
};

const timeOf = (random: Random): Timestamp =>
  timestampSchema.parse(
    new Date(
      Date.UTC(2026, 11, 13 + random.below(3), random.below(24), 0, random.below(60)),
    ).toISOString(),
  );

/** A fact with its id and author, as a store keeps it. */
export const keptAs = (
  fact: ReturnType<typeof factOf>,
  by: z.input<typeof agentSchema>,
): KeptOf<DalboFacts> => {
  const author = agentSchema.parse(by);
  return { id: idOf(fact, author), author, fact };
};

/** The same as a log holds it. */
const rowOfKept = ({ id, author, fact }: KeptOf<DalboFacts>): PageRow => ({ ...fact, id, author });

type Kind = FactType<DalboFacts>;
type RawFields = NonNullable<Parameters<typeof factOf>[1]>;

/** What a row is about, over its kind's own fields. */
const fieldsOf = (random: Random, kind: Kind, sliks: readonly FactId[]): RawFields => {
  const slik = () => pick(random, sliks);
  const slice = { sliceId: pick(random, SLICES) };
  const given: Partial<Record<Kind, () => RawFields>> = {
    sliceAdded: () => ({
      ...slice,
      parentSliceId: random.below(2) === 0 ? null : pick(random, SLICES),
    }),
    slikRelatesTo: () => ({
      slikId: slik(),
      toSlikId: slik(),
      relation: pick(random, ["re", "supersedes"]),
    }),
    slikAddressedTo: () => ({ slikId: slik(), toAgent: pick(random, AGENTS) }),
    slikSeen: () => ({ slikId: slik(), seenByAgent: pick(random, AGENTS) }),
    rowLabelled: () =>
      random.below(4) === 0
        ? {}
        : { aboutKind: "slikWritten", aboutId: slik(), label: pick(random, LABELS) },
  };
  const isOfSlice = /^(?:slice|plan|work[DA]|branch|mergeRequested)/u.test(kind);
  return given[kind]?.() ?? (isOfSlice ? slice : {});
};

/** A message each writer may have written, by its number. */
const messages = (random: Random): readonly KeptOf<DalboFacts>[] =>
  AGENTS.flatMap((writtenByAgent) =>
    Array.from({ length: random.below(4) }, (_none, at) =>
      keptAs(
        factOf("slikWritten", {
          writtenByAgent,
          slikNumber: at + 1,
          atTime: timeOf(random),
          slikText: `message ${String(at + 1)}\n\nits \`body\`, seed ${String(random.below(99))}`,
        }),
        writtenByAgent,
      ),
    ),
  );

/** A message's id that no row has. */
const NOT_HELD = factIdSchema.parse("MtHWG-7GbtnFuy2RgEN2Fw");

export const keptBySeed = (random: Random): readonly KeptOf<DalboFacts>[] => {
  const written = messages(random);
  const sliks = [...written.map(({ id }) => id), NOT_HELD];
  const others = Array.from({ length: random.below(40) }, () => {
    const kind = pick(
      random,
      FACT_TYPES.filter((type) => type !== "slikWritten"),
    );
    const fields = { ...fieldsOf(random, kind, sliks), atTime: timeOf(random) };
    return keptAs(factOf(kind, fields), pick(random, AGENTS));
  });
  // Each id once, as the logs give them; their order is the seed's.
  const rows = [...new Map([...written, ...others].map((row) => [row.id, row])).values()];
  return rows
    .map((row) => [random.below(1000), row] as const)
    .toSorted(([one], [other]) => one - other)
    .map(([, row]) => row);
};

export const rowsBySeed = (random: Random): readonly PageRow[] =>
  keptBySeed(random).map((kept) => rowOfKept(kept));
