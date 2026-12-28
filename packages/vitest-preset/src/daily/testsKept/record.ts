import { DAILY_RUNS } from "#src/daily/checksOf.ts";
import { z } from "zod";
import { KIND_OF_RUN, vitestRunSchema } from "#src/tags/kinds.contract.ts";
import { typeByFolder } from "#src/tags/places.ts";
import { testFileSchema } from "#src/tags/tags.contract.ts";
import { levelOf } from "./level.ts";
import { placeOf } from "./place.ts";
import {
  type CountedByType,
  countedTypeSchema,
  type KeptTest,
  type LandingTests,
  landingTestsSchema,
  type ListedWithTags,
  type RecordOf,
  type RepoRoot,
  runsFromSchema,
  type TestsCompared,
  type TestsKeptSaid,
  testNameSchema,
  type TestsOfFile,
  type TestsPlace,
  type TestsRecord,
  testsRecordSchema,
} from "./testsKept.contract.ts";

/** Every test there is at a commit, from what Vitest lists, and how many of each there are (slice-047f, Designs 5 and 7). */

/** The tags a scenario's name ends with, as quickpickle writes them. */
const ENDING_TAGS = /\s*\((?:@[^\s()]+\s*)+\)$/u;

/** A run's name as a plain word, to look its kind up by. */
const runWordSchema = z.enum(vitestRunSchema.options);

type FileListed = ListedWithTags["files"][number];
const testsOf = (
  kind: ListedWithTags["kind"],
  { name, tests }: FileListed,
  root: RepoRoot,
): TestsOfFile => {
  const file = testFileSchema.parse(
    name.startsWith(`${root}/`) ? name.slice(root.length + 1) : name,
  );
  const byFolder = typeByFolder(file);
  const type = byFolder === "shared" ? KIND_OF_RUN[runWordSchema.parse(kind)] : byFolder;
  return {
    file,
    tests: tests.map(({ fullName, tags }) => ({
      name: testNameSchema.parse(fullName.replace(ENDING_TAGS, "")),
      ...levelOf(tags, type),
    })),
  };
};

export const recordOf: RecordOf = (commit, listed, root) =>
  testsRecordSchema.parse({
    format: 1,
    commit,
    kinds: DAILY_RUNS.flatMap((kind) => {
      const all = listed.filter((one) => String(one.kind) === kind);
      // A file several projects list, as a feature is on each store set, is there once.
      const files = new Map(
        all
          .flatMap((one) => one.files.map((file) => testsOf(one.kind, file, root)))
          .map((one) => [one.file, one]),
      );
      const inOrder = [...files.values()].toSorted((one, other) =>
        one.file.localeCompare(other.file, "en"),
      );
      return inOrder.length === 0 ? [] : [{ kind, files: inOrder }];
    }),
  });

/** A record's files, of every kind; none where nothing's kept yet. */
export const filesIn = (record: TestsRecord | null): readonly TestsOfFile[] =>
  record?.kinds.flatMap(({ files }) => files) ?? [];

type Placed = readonly { readonly place: TestsPlace; readonly test: KeptTest }[];
const placed = (record: TestsRecord | null): Placed =>
  filesIn(record).flatMap(({ file, tests }) =>
    tests.map((test) => ({ place: placeOf(file), test })),
  );

const byType = (all: Placed, place: TestsPlace): CountedByType => {
  const of = (type: KeptTest["type"]) =>
    all.filter((one) => one.place === place && one.test.type === type).length;
  return {
    unit: of("unit"),
    property: of("property"),
    integration: of("integration"),
    e2e: of("e2e"),
    stress: of("stress"),
    shared: of("shared"),
  };
};
/** How many of each type in each place, then and now. */
export const countsOf = (
  was: TestsRecord | null,
  now: TestsRecord,
): NonNullable<Parameters<TestsKeptSaid>[2]> => {
  const [before, after] = [placed(was), placed(now)];
  const places = new Set([...before, ...after].map(({ place }) => place));
  return new Map(
    [...places]
      .toSorted()
      .map((place) => [place, { was: byType(before, place), now: byType(after, place) }]),
  );
};

/** How many of each type and first run there are at one place, none among them. */
const countsAt = (here: ReturnType<typeof placed>) =>
  countedTypeSchema.options.flatMap((type) =>
    runsFromSchema.options.map((runs) => {
      const those = here.filter(({ test }) => test.type === type && test.runs === runs);
      return { type, runs, many: those.length };
    }),
  );

/** What's kept of a landing for good: its counts by place, type and first run, and what it moved. */
export const landingOf = (
  was: TestsRecord | null,
  now: TestsRecord,
  compared: TestsCompared,
): LandingTests => {
  const all = placed(now);
  const places = [...new Set(all.map(({ place }) => place))].toSorted();
  const counts = places.flatMap((place) => {
    const here = all.filter((one) => one.place === place);
    return countsAt(here).map((count) => ({ place, ...count }));
  });
  return landingTestsSchema.parse({
    format: 1,
    commit: now.commit,
    before: was?.commit ?? null,
    counts: counts.filter(({ many }) => many > 0),
    compared,
  });
};
