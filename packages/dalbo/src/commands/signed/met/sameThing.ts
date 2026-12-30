import { type ShownWords, shownWords } from "dalbo-brands";
import {
  type CommandName,
  type DalboFacts,
  type FactOf,
  purposeOf,
  sliceIdSchema,
} from "dalbo-facts";
import type { SameThing } from "dalbo-store-interface";
import { z } from "zod";
import { CATALOG } from "#src/catalog/catalog.ts";

/**
 * Whether a command that makes a new thing each time is asked for one that's kept already (slice-062g, Design 8): every row whole, but for
 * the time, the number, and each id made from those, which its catalog entry names, `makesANewOne`.
 */

type Fact = FactOf<DalboFacts>;

/** A row that names a slice. */
const OF_A_SLICE = z.looseObject({ sliceId: sliceIdSchema });

/** What of a slice's id isn't its number: a purpose subslice's purpose, which was asked for. */
const purposeIn = (fact: Fact): ReturnType<typeof purposeOf> => {
  const { success, data } = OF_A_SLICE.safeParse(fact);
  return success ? purposeOf(data.sliceId) : null;
};

/** A row in one line, the same for two that differ only in `butFor`. */
const lineOf = (fact: Fact, butFor: ReadonlySet<PropertyKey>): ShownWords =>
  shownWords(
    [
      `purpose=${purposeIn(fact) ?? "none"}`,
      ...Object.entries(fact)
        .filter(([field]) => !butFor.has(field) && !butFor.has(`${fact.type}.${field}`))
        .map(([field, value]) => `${field}=${JSON.stringify(value)}`)
        .toSorted(),
    ].join(" "),
  );

const linesOf = (facts: readonly Fact[], butFor: ReadonlySet<PropertyKey>): ShownWords =>
  shownWords(
    facts
      .map((fact) => lineOf(fact, butFor))
      .toSorted()
      .join("\n"),
  );

const sameBut =
  (butFor: ReadonlySet<PropertyKey>): SameThing<DalboFacts> =>
  (kept, asked) =>
    linesOf(kept, butFor) === linesOf(asked, butFor);

/** How `command` knows the same thing again; null for one that doesn't make a new one each time. */
export const sameThingFor = (command: CommandName | null): SameThing<DalboFacts> | null => {
  const butFor = CATALOG.commands.find(({ id }) => id === command)?.makesANewOne;
  return butFor === undefined ? null : sameBut(new Set<PropertyKey>(butFor));
};
