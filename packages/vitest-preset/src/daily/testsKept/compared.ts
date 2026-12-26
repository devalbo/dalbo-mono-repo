import { defaultBranded } from "dalbo-brands";
import { z } from "zod";
import type { TestFile } from "#src/tags/tags.contract.ts";
import {
  type CompareTests,
  countedTypeSchema,
  type KeptTest,
  runsFromSchema,
  type TestsCompared,
  testsComparedSchema,
  type TestsOfFile,
  type Weaker,
} from "./testsKept.contract.ts";

/** What's gone, moved, added and weaker between two lists of tests, and where there are fewer (slice-047f). */

const pairKeySchema = defaultBranded("TestPairKey", z.string()).schema();
type InFile = Weaker["was"];
interface Paired {
  readonly pairs: readonly Weaker[];
  readonly was: readonly InFile[];
  readonly now: readonly InFile[];
}

const each = (files: readonly TestsOfFile[]): readonly InFile[] =>
  files.flatMap(({ file, tests }) => tests.map((test) => ({ file, test })));
/** What two are paired by, each a key of its own. */
const keyFrom = (...parts: readonly (InFile["file"] | KeptTest[keyof KeptTest])[]) =>
  pairKeySchema.parse(JSON.stringify(parts));
const nameIn = ({ file, test }: InFile) => keyFrom(file, test.name);
/** Its level, its first run and its setup too. */
const alike = ({ file, test }: InFile) =>
  keyFrom(file, test.name, test.type, test.runs, test.setup);
const nameAlone = ({ test }: InFile) => keyFrom(test.name);
const nameAlike = ({ test }: InFile) => keyFrom(test.name, test.type, test.runs, test.setup);

/** Paired one for one among those `keyOf` gives one key; what's left of each side stays in its order. */
const pairedBy = (before: Paired, keyOf: typeof nameIn): Paired => {
  const others = Map.groupBy(before.now, keyOf);
  const pairs = [...Map.groupBy(before.was, keyOf)].flatMap(([key, was]) => {
    const now = others.get(key) ?? [];
    return was.flatMap((one, at) =>
      now.slice(at, at + 1).map((other) => ({ was: one, now: other })),
    );
  });
  const taken = new Set(pairs.flatMap((pair) => [pair.was, pair.now]));
  return {
    pairs: [...before.pairs, ...pairs],
    was: before.was.filter((one) => !taken.has(one)),
    now: before.now.filter((one) => !taken.has(one)),
  };
};

/** At another level, of another setup, or in fewer runs than it was. */
const isWeaker = ({ was: { test: was }, now: { test: now } }: Weaker) => {
  const order = runsFromSchema.options;
  return (
    was.type !== now.type ||
    was.setup !== now.setup ||
    order.indexOf(now.runs) > order.indexOf(was.runs)
  );
};

const byFile = (one: Pick<InFile, "file">, other: Pick<InFile, "file">) =>
  one.file.localeCompare(other.file, "en");

const filesOf = (all: readonly InFile[]): TestsCompared["gone"] =>
  [...Map.groupBy(all, ({ file }) => file)]
    .map(([file, tests]) => ({ file, tests: tests.map(({ test }) => test) }))
    .toSorted(byFile);

const fewerOf = (
  { was, now }: Paired,
  placeOf: (file: TestFile) => TestsCompared["fewer"][number]["place"],
) => {
  const places = [...new Set(was.map(({ file }) => placeOf(file)))].toSorted();
  return places.flatMap((place) =>
    countedTypeSchema.options.flatMap((type) => {
      const of = (all: readonly InFile[]) =>
        all.filter(({ file, test }) => test.type === type && placeOf(file) === place).length;
      const by = of(was) - of(now);
      return by > 0 ? [{ place, type, by }] : [];
    }),
  );
};

export const compareTests: CompareTests = (was, now, placeOf) => {
  const all: Paired = {
    pairs: [],
    was: each(was).toSorted(byFile),
    now: each(now).toSorted(byFile),
  };
  // In its own file first, or one that stayed would be taken for another's that moved.
  const stayed = pairedBy(pairedBy(all, alike), nameIn);
  const left = pairedBy(pairedBy({ ...stayed, pairs: [] }, nameAlike), nameAlone);
  return testsComparedSchema.parse({
    gone: filesOf(left.was),
    moved: left.pairs.length,
    added: left.now.length,
    weaker: [...stayed.pairs, ...left.pairs]
      .filter((pair) => isWeaker(pair))
      .toSorted((one, other) => byFile(one.was, other.was)),
    fewer: fewerOf(left, placeOf),
  });
};
