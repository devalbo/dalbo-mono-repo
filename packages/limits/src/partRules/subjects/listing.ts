import { type ShownWords, shownWords } from "dalbo-brands";
import { type CheckReport, passing } from "#src/report.ts";
import { filesOf, importsOf, pairsIn } from "./judged.ts";
import type { Subject, UsedAcross } from "./subjects.contract.ts";

/** `pnpm subject-uses --of <part>` (slice-049c, Design 7): every import of one part's that goes against the rule, by the part and the file it uses. */

const placeOf = ({ file, line }: UsedAcross) => `    ${file}:${String(line)}`;

export const listingOf = (subject: Subject, found: readonly UsedAcross[]): CheckReport => {
  const own = found.filter(({ from }) => from === subject);
  const pairs = pairsIn(own);
  const files = pairs.flatMap((pair) => filesOf(pair, own));
  const lines: readonly ShownWords[] = pairs
    .flatMap((pair) => [
      `${subject} uses of ${pair.uses}, and may not:`,
      ...filesOf(pair, own).flatMap(({ uses }) => [
        `  ${uses}, by`,
        ...importsOf(pair, own)
          .filter((one) => one.uses === uses)
          .map((one) => placeOf(one)),
      ]),
    ])
    .map((line) => shownWords(line));
  const summary = shownWords(
    `${subject}: ${String(files.length)} of another part's files used, by ${String(own.length)} imports`,
  );
  return { ...passing(summary, []), lines: [...lines, summary] };
};
