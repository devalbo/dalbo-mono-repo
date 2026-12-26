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
const keyFrom = (
  ...parts: readonly (InFile["file"] | InFile["test"]["name"] | ReturnType<typeof levelOf>)[]
) => pairKeySchema.parse(JSON.stringify(parts));
const nameIn = ({ file, test }: InFile) => keyFrom(file, test.name);
const alike = ({ file, test }: InFile) => keyFrom(file, test.name, levelOf(test));
const nameAlone = ({ test }: InFile) => keyFrom(test.name);
const nameAlike = ({ test }: InFile) => keyFrom(test.name, levelOf(test));

/** Its level, its first run and its setup, as one word. */
const levelOf = ({ type, runs, setup }: KeptTest) => [type, runs, setup].join(" ");

/** The first of each side one for one, and those of the longer that are left. */
const oneForOne = (was: readonly InFile[], now: readonly InFile[]): Paired => {
  const many = Math.min(was.length, now.length);
  const others = now.slice(0, many);
  return {
    pairs: was.slice(0, many).flatMap((one, at) => {
      const other = others[at];
      return other === undefined ? [] : [{ was: one, now: other }];
    }),
    was: was.slice(many),
    now: now.slice(many),
  };
};

/** Paired one for one among those `keyOf` gives one key. */
const pairedBy = (before: Paired, keyOf: typeof nameIn): Paired => {
  const others = Map.groupBy(before.now, keyOf);
  const groups = [...Map.groupBy(before.was, keyOf)].map(([key, was]) =>
    oneForOne(was, others.get(key) ?? []),
  );
  const taken = new Set(groups.flatMap(({ pairs }) => pairs.map(({ now }) => now)));
  return {
    pairs: [...before.pairs, ...groups.flatMap(({ pairs }) => pairs)],
    was: groups.flatMap(({ was }) => was),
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
