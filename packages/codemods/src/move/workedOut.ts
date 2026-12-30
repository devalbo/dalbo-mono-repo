import { codeLineSchema } from "#src/codemod.contract.ts";
import type { Among } from "#src/move/among.ts";
import { type Decided, decidedOf } from "#src/move/imports/decided.ts";
import { importsOf } from "#src/move/imports/given.ts";
import { type Given, givenBy, givenNow } from "#src/move/packages/gives.ts";
import type { MovingRefused } from "#src/moving.contract.ts";

/** Every import looked at, and what's to be done; or why it can't be, with all that's in the way (slice-064b, Designs 4 to 7). */

export interface Worked {
  readonly decided: readonly Decided[];
  /** What entries come to give, and don't yet. */
  readonly given: readonly Given[];
}

type WorkedOut =
  | { readonly is: "worked"; readonly worked: Worked }
  | { readonly is: "refused"; readonly refusal: MovingRefused };

const reachingBack = (decided: readonly Decided[]): MovingRefused | null => {
  const imports = decided.flatMap(({ import: { file, line }, reaches }) =>
    reaches.map((each) => ({ file, line, reaches: each })),
  );
  return imports.length === 0 ? null : { refused: "reaches-back", imports };
};

const notGiven = (decided: readonly Decided[]): MovingRefused | null => {
  const places = decided.flatMap(({ import: { file, line }, cant }) =>
    cant === null ? [] : [{ file, line, why: cant }],
  );
  return places.length === 0 ? null : { refused: "cant-be-given", places };
};

/** Each name that its entry gives already, as another file's, or that two files would have it give. */
const taken = (given: readonly Given[], { sources }: Among): MovingRefused | null => {
  const wanted = Map.groupBy(given, ({ entry, name }) => `${entry.file}#${name}`);
  const clashing = [...wanted.values()].filter(
    (each) => each.length > 1 || each.some((one) => givenNow(one, sources) === "another"),
  );
  const places = clashing.flat().map(({ name, was }) => {
    const [declared] = sources.get(was)?.getExportedDeclarations().get(name) ?? [];
    return { file: was, line: codeLineSchema.parse(declared?.getStartLineNumber() ?? 1) };
  });
  return places.length === 0 ? null : { refused: "name-taken", places };
};

export const workedOut = (among: Among): WorkedOut => {
  const { sources } = among;
  const decided = [...sources]
    .flatMap(([file, source]) => importsOf(file, source))
    .map((each) => decidedOf(each, among));
  const all = givenBy(decided.flatMap(({ gives }) => gives));
  const refusal = reachingBack(decided) ?? notGiven(decided) ?? taken(all, among);
  if (refusal !== null) return { is: "refused", refusal };
  const given = all.filter((each) => givenNow(each, sources) === "nothing");
  return { is: "worked", worked: { decided, given } };
};
