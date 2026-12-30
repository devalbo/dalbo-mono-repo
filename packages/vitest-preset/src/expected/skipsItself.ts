import { type ShownWords, shownWords } from "dalbo-brands";
import { reportLineSchema, type TestTag } from "#src/tags/tags.contract.ts";
import {
  type Ended,
  type ForWhatIsWritten,
  type NotForThisRun,
  forWhatIsWrittenSchema,
  type SkipsJudged,
  type SkipsSaid,
  type TestInRun,
} from "./skipsItself.contract.ts";

/** A test is expected to pass, and a skip is written beside it: which weren't, and which skips and tests of another run there were (slice-040b). */

/** Every test is, where its package says nothing. */
export const forEveryRun: NotForThisRun = () => null;

/** A skip that somebody decided on, and not another run's test: it's done in none till what's written is gone. */
export const isDeliberate = (tag: TestTag): boolean =>
  tag.startsWith("blocked-by:") || String(tag) === "test-phase:by-hand";

const lineOf = ({ project, file, test }: TestInRun, why: ShownWords) =>
  reportLineSchema.parse(`  ${project}: ${file} > ${test}: ${why}`);
const UNSAID = shownWords("it skipped itself, and nothing beside it says so");
const passedThough = (written: ShownWords): ShownWords =>
  shownWords(`it passed, and what's beside it says that it isn't for this run: ${written}`);

/** Once for each time it's there, in the order of the words. */
const counted = (written: readonly ShownWords[]): readonly ForWhatIsWritten[] =>
  [...Map.groupBy(written, (words) => words)]
    .toSorted(([one], [other]) => (one < other ? -1 : 1))
    .map(([words, { length }]) => forWhatIsWrittenSchema.parse({ written: words, tests: length }));

const tagsOf = (ended: readonly Ended[]): readonly TestTag[] =>
  ended.flatMap((one) => (one.is === "skipped-by-tag" ? [one.tag] : []));

export const skipsJudged: SkipsJudged = (notFor, ended) => {
  const itself = ended.flatMap(({ is, test }) =>
    is === "skipped-itself" ? [{ test, written: notFor(test) }] : [],
  );
  const passed = ended.flatMap(({ is, test }) =>
    is === "passed" ? [{ test, written: notFor(test) }] : [],
  );
  const tags = tagsOf(ended);
  return {
    refused: [
      ...itself.flatMap(({ test, written }) => (written === null ? [lineOf(test, UNSAID)] : [])),
      ...passed.flatMap(({ test, written }) =>
        written === null ? [] : [lineOf(test, passedThough(written))],
      ),
    ],
    skipped: counted(tags.filter((tag) => isDeliberate(tag)).map((tag) => shownWords(tag))),
    notForThisRun: counted([
      ...itself.flatMap(({ written }) => (written === null ? [] : [written])),
      ...tags.filter((tag) => !isDeliberate(tag)).map((tag) => shownWords(tag)),
    ]),
  };
};

const said = (what: ShownWords, each: readonly ForWhatIsWritten[]): readonly ShownWords[] =>
  each.length === 0
    ? []
    : [
        shownWords(
          `${what}: ${each.map(({ written, tests }) => `${tests} by ${written}`).join(", ")}`,
        ),
      ];

export const skipsSaid: SkipsSaid = ({ skipped, notForThisRun }) => [
  ...said(shownWords("skipped, as written beside them"), skipped),
  ...said(shownWords("not for this run"), notForThisRun),
];
