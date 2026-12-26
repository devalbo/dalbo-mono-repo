import { defaultBranded, type Inferred, shownWords } from "dalbo-brands";
import { z } from "zod";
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

/** What each landing begins with in git's log: a character no path or subject has. */
export const LANDING_MARK = "\u001E";
export const landingsLogSchema = defaultBranded("LandingsLog", z.string()).schema();
type LandingsLog = Inferred<typeof landingsLogSchema>;

/** A landing, and the files it changed. */
export interface LandingRead extends LandingHere {
  readonly files: ReadonlySet<TestFile>;
}
/** Each landing since the last record, the newest first: its commit and subject on a line, then its files, one a line. */
export const landingsIn = (log: LandingsLog): readonly LandingRead[] =>
  log
    .split(LANDING_MARK)
    .slice(1)
    .map((one) => {
      const [heading = "", ...files] = one.split("\n").filter((line) => line !== "");
      const [commit, ...subject] = heading.split(" ");
      return {
        commit: listedCommitSchema.parse(commit),
        subject: shownWords(subject.join(" ")),
        files: new Set(files.map((file) => testFileSchema.parse(file))),
      };
    });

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
