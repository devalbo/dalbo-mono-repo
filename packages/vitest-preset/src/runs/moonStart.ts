import { type Inferred, shownWords } from "dalbo-brands";
import { CACHED, moonWordSchema } from "#src/daily/checkList.contract.ts";
import { type CheckStage, type MoonStartOf, STOP_AT_FIRST_FAILURE } from "./stages.contract.ts";
import { stagesOf } from "./stages.ts";

/** How `pnpm check` and `pnpm check:all` start moon, once a stage (slices 047a and 047b): what the list says. */

const EXEC = moonWordSchema.parse("exec");
const ON_FAILURE = moonWordSchema.parse("--on-failure");
const GO_ON = moonWordSchema.parse("continue");
const BAIL = moonWordSchema.parse("bail");
const FORCE = moonWordSchema.parse("--force");
const TAKES_CACHED = moonWordSchema.parse(CACHED);
const STOPS = moonWordSchema.parse(STOP_AT_FIRST_FAILURE);
const OURS: ReadonlySet<Inferred<typeof moonWordSchema>> = new Set([TAKES_CACHED, STOPS]);

export const moonStartOf: MoonStartOf = (command, typed, reviewing) => {
  const whole = command === "check:all";
  const cached = typed.includes(TAKES_CACHED);
  if (cached && !whole)
    return {
      is: "refused",
      why: shownWords(
        `check: ${CACHED} is check:all's: pnpm check takes what passed from the cache already`,
      ),
    };
  const stopsAtFirst = typed.includes(STOPS);
  const runs = stagesOf(command, reviewing);
  const wordsOf = (stage: CheckStage) => [
    EXEC,
    ON_FAILURE,
    stopsAtFirst ? BAIL : GO_ON,
    ...runs[stage].map((check) => moonWordSchema.parse(`:${check}`)),
    ...(whole && !cached ? [FORCE] : []),
    ...typed.filter((word) => !OURS.has(word)),
  ];
  return {
    is: "start",
    runs,
    words: { static: wordsOf("static"), tests: wordsOf("tests") },
    stopsAtFirst,
    testRun: whole ? "whole" : null,
  };
};
