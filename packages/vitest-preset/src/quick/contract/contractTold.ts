import { type ShownWords, shownWords } from "dalbo-brands";
import type { ContractText, ValuesWritten } from "#src/quick/quick.contract.ts";

/** What a package promises, as text to be hashed, or why it can't be told (slice-047g, Design 5). */

/** What TypeScript wrote of its types, or what it said in place of that. */
export type TypesWritten =
  | { readonly is: "written"; readonly text: ShownWords }
  | { readonly is: "refused"; readonly said: ShownWords };
/** What its entry exports by value, or what loading it threw. */
export type EntryLoaded =
  | { readonly is: "loaded"; readonly values: ReturnType<ValuesWritten> }
  | { readonly is: "threw"; readonly said: ShownWords };
/** A package this one uses, and its `contract.sum`; null where it has none, as `dalbo-vitest-preset` hasn't. */
export interface UsedSum {
  readonly name: ShownWords;
  readonly sum: ShownWords | null;
}

/** A tool's words cut to their first line, so a package has one line in `quick`. */
const firstOf = (said: ShownWords) =>
  said
    .split("\n")
    .map((line) => line.trim())
    .find((line) => line !== "") ?? "it didn't say";

const entryWhy = (entry: EntryLoaded) => {
  if (entry.is === "threw") return [`its entry throws as it loads: ${firstOf(entry.said)}`];
  const { refused } = entry.values;
  return refused.length === 0 ? [] : [`can't write out ${refused.join(", ")}`];
};

interface PackageLooked {
  readonly types: TypesWritten;
  readonly entry: EntryLoaded;
  readonly source: ShownWords;
  readonly used: readonly UsedSum[];
}
export const contractTold = ({ types, entry, source, used }: PackageLooked): ContractText => {
  const why = [
    ...(types.is === "refused" ? [`its types can't be written out: ${firstOf(types.said)}`] : []),
    ...entryWhy(entry),
  ];
  if (types.is === "written" && entry.is === "loaded" && why.length === 0)
    return { is: "written", text: shownWords(`${entry.values.text}${types.text}`) };
  const none = used.filter(({ sum }) => sum === null).map(({ name }) => name);
  return {
    is: "cannot-tell",
    source,
    usedSums: used.flatMap(({ sum }) => (sum === null ? [] : [sum])),
    why: shownWords(
      [
        ...why,
        ...(none.length === 0 ? [] : [`${none.join(", ")}, which it uses, has no sum to go by`]),
      ].join("; "),
    ),
  };
};

/** What's hashed. Never why, which can name a place on this computer. */
export const hashedOf = (told: ContractText): ShownWords =>
  told.is === "written"
    ? told.text
    : shownWords(JSON.stringify([told.is, told.source, told.usedSums]));
/** What goes to `contract.why`: nothing where it could tell. */
export const whyOf = (told: ContractText): ShownWords =>
  told.is === "written" ? shownWords("") : told.why;
