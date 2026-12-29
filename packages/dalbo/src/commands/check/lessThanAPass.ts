import { type Inferred, nonEmptyFreeText } from "dalbo-brands";
import type { z } from "zod";
import type { ToldApart } from "./toldApart.ts";

/** What a pass has, one thing at a time (slice-003a4, Design 2), and what's said of a run that ended well without it. */

const whySchema = nonEmptyFreeText("how the two differ");
export type Why = Inferred<typeof whySchema>;
type Words = z.input<typeof whySchema>;
type Lacks = (told: ToldApart) => Why | null;

const said = (...words: readonly Words[]): Why => whySchema.parse(words.join(" "));
/** Each of `names` once, then what's so of them; null for none. */
const saidOf = (names: readonly Words[], what: Words): Why | null =>
  names.length === 0 ? null : said([...new Set(names)].join(", "), what);

const itsBeginning: Lacks = ({ first, begins }) =>
  first === "begins" && begins.length === 1
    ? null
    : said("it didn't say, first and once, what it runs");

const itsEnd: Lacks = ({ last, ends }) =>
  last === "ended" && ends.length === 1
    ? null
    : said("it didn't say, last and once, that it ended");

const thatItPassed: Lacks = ({ ends }) =>
  ends.every(({ passed }) => passed) ? null : said("it said that it failed");

const checksNamed = ({ begins }: ToldApart) => begins.flatMap(({ runs }) => runs);

const aStageForEach: Lacks = (told) => {
  const begun = new Set(told.stagesBegun.flatMap(({ runs }) => runs));
  return saidOf(
    checksNamed(told).filter((check) => !begun.has(check)),
    "was in no stage that began",
  );
};

const everyStagesEnd: Lacks = ({ stagesBegun, stagesEnded }) => {
  const begun = stagesBegun.map(({ stage }) => stage);
  const ended = stagesEnded.map(({ stage }) => stage);
  const once = (stage: Words) =>
    [begun, ended].every((stages) => stages.filter((each) => each === stage).length === 1);
  return saidOf(
    [...begun, ...ended].filter((stage) => !once(stage)),
    "didn't begin once and end once",
  );
};

const everyStagesPass: Lacks = ({ stagesEnded }) =>
  saidOf(
    stagesEnded
      .filter(({ passed, failed }) => !passed || failed.length > 0)
      .map(({ stage }) => stage),
    "had a check that failed",
  );

const aResultForEach: Lacks = (told) => {
  const known = new Set(told.results.map(({ check }) => check));
  return saidOf(
    checksNamed(told).filter((check) => !known.has(check)),
    "was given no result",
  );
};

const everyChecksPass: Lacks = ({ results }) =>
  saidOf(
    results.filter(({ how }) => how !== "passed").map(({ check }) => check),
    "didn't pass",
  );

/** In the order they're looked for: the first that's missing is the one that's said. */
const A_PASS_HAS: readonly Lacks[] = [
  itsBeginning,
  itsEnd,
  thatItPassed,
  aStageForEach,
  everyStagesEnd,
  everyStagesPass,
  aResultForEach,
  everyChecksPass,
];

/** Null where nothing is missing. */
export const lessThanAPass: Lacks = (told) =>
  A_PASS_HAS.map((lacks) => lacks(told)).find((why) => why !== null) ?? null;

/** Of a run that said it passed, and whose program didn't end well. */
export const SAID_IT_PASSED = whySchema.parse("it said that it passed, and its exit isn't 0");

/** Of a run that said nothing had changed. */
export const NOT_ALONE = whySchema.parse(
  "it said that nothing had changed, and more than that or an exit that isn't 0",
);

/** Of a run that told a line dalbo can't read. */
export const UNREADABLE = whySchema.parse("it told a line that dalbo can't read");
