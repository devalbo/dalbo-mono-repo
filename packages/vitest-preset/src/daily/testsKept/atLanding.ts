import { shownWords } from "dalbo-brands";
import type { Step } from "dalbo-version-control";
import { type TestFile, testFileSchema } from "#src/tags/tags.contract.ts";
import { compareTests } from "./compared.ts";
import { placeOf } from "./place.ts";
import { countsOf, filesIn, landingOf } from "./record.ts";
import { testsKeptSaid } from "./said.ts";
import {
  type LandingHere,
  type LandingTests,
  listedCommitSchema,
  type TestsKeptSaid,
  type TestsRecord,
} from "./testsKept.contract.ts";

/** The tests at a landing beside the last record's: what's kept of it, and what's said (slice-047f, Designs 5 and 8). */

/** A landing, and the files it changed. */
export interface LandingRead extends LandingHere {
  readonly files: ReadonlySet<TestFile>;
}
const subjectOf = ({ message }: Pick<Step, "message">) =>
  shownWords(message.split("\n").at(0) ?? "");
/** Each landing since the last record, as it's told of: its commit, its message's first line, and its files. */
export const landingsIn = (steps: readonly Step[]): readonly LandingRead[] =>
  steps.map((step) => ({
    commit: listedCommitSchema.parse(step.commit),
    subject: subjectOf(step),
    files: new Set(step.files.map((file) => testFileSchema.parse(file))),
  }));

const short = (commit: TestsRecord["commit"]) => commit.slice(0, 8);
const headingOf = (was: TestsRecord | null, now: TestsRecord) => {
  const many = filesIn(now).reduce((sum, { tests }) => sum + tests.length, 0);
  const before = was === null ? "none were kept before" : `last kept at ${short(was.commit)}`;
  return `tests-kept: ${many.toLocaleString("en")} tests at ${short(now.commit)}; ${before}`;
};

interface Kept extends ReturnType<TestsKeptSaid> {
  readonly landing: LandingTests;
}
/** `landings` are those since `was`. Each but the newest went by with no record of its own, and that's said. */
export const keptAtLanding = (
  was: TestsRecord | null,
  now: TestsRecord,
  landings: readonly LandingRead[],
): Kept => {
  const compared = compareTests(filesIn(was), filesIn(now), placeOf);
  const changing = new Map(
    compared.gone.map(({ file }) => [file, landings.filter(({ files }) => files.has(file))]),
  );
  const unrecorded = landings
    .slice(1)
    .map(({ commit, subject }) =>
      shownWords(`  a landing with no record of its own: ${subject}, ${short(commit)}`),
    );
  const { lines } = testsKeptSaid(compared, changing, countsOf(was, now));
  return {
    landing: landingOf(was, now, compared),
    lines: [shownWords(headingOf(was, now)), ...unrecorded, ...lines],
  };
};
