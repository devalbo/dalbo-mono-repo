import { type Inferred, shownWords } from "dalbo-brands";
import { CACHED, type MoonStartOf, moonWordSchema } from "#src/daily/checkList.contract.ts";
import { checkCommandSchema } from "#src/daily/checkWords.contract.ts";
import { checksOf } from "#src/daily/checksOf.ts";

/** How `pnpm check` and `pnpm check:all` start moon (slice-047a, Design 2): what the list says, in the words the scripts had. */

const RUN = moonWordSchema.parse("run");
const FORCE = moonWordSchema.parse("--force");
const OURS = moonWordSchema.parse(CACHED);
type Words = readonly Inferred<typeof moonWordSchema>[];

const started = (command: Parameters<MoonStartOf>[0], more: Words): Words => [
  RUN,
  ...checksOf(checkCommandSchema.parse(command)).map((check) => moonWordSchema.parse(`:${check}`)),
  ...more,
];

export const moonStartOf: MoonStartOf = (command, typed) => {
  const cached = typed.includes(OURS);
  const passedOn = typed.filter((word) => word !== OURS);
  if (command === "check:all")
    return {
      is: "start",
      words: started(command, [...(cached ? [] : [FORCE]), ...passedOn]),
      testRun: "whole",
    };
  return cached
    ? {
        is: "refused",
        why: shownWords(
          `check: ${CACHED} is check:all's: pnpm check takes what passed from the cache already`,
        ),
      }
    : { is: "start", words: started(command, passedOn), testRun: null };
};
