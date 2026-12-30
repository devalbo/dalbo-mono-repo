import { type ShownWords, shownWords } from "dalbo-brands";
import type { OldRow } from "dalbo-facts";
import { suggested } from "#src/catalog/said.ts";
import { firstOfThem, oldRowWords } from "#src/commands/store/migrating/whole/filledWords.ts";
import type { LeftRow } from "./leftIn.ts";

/** What's said of rows that a run of `facts migrate` left: each by its store and whose it is, then what they wait for (slice-062h, Design 9). */

/** Rows left for one reason, all said together. */
type Lines = readonly ShownWords[];

const authorOf = ({ author }: Pick<OldRow, "author">): ShownWords => shownWords(author ?? "no one");

const notIn = ({ row, store }: LeftRow, why: ShownWords): ShownWords =>
  shownWords(`${oldRowWords(row)} isn't in ${store}${why}`);

/** What's said of one, and what's said once after them all. */
interface WhyLeft {
  readonly why: ShownWords;
  readonly after: Lines;
}

/** `facts copy` isn't told that a row is too big, so it stops at it each time. */
const NO_WAY_ON = shownWords(
  "a command that reads rows of its kind is refused, and dalbo has no way on for this yet",
);

const WHY: Readonly<Record<LeftRow["why"], (one: LeftRow) => WhyLeft>> = {
  "its-author-isnt-here": ({ row, isNoted }) => {
    const by = authorOf(row);
    const till = isNoted
      ? `till then ${by}'s next write finishes it, and other commands go on`
      : "till then a command that reads rows of its kind is refused";
    return {
      why: shownWords(`, and it's ${by}'s`),
      after: [
        shownWords(`${by} copies it: ${suggested("facts copy", [["author", by]], "")}`),
        shownWords(till),
      ],
    };
  },
  "too-big": ({ store, isNoted }) => ({
    why: shownWords(`: it's over the size ${store} takes, whoever copies it`),
    after: isNoted ? [] : [NO_WAY_ON],
  }),
  "has-no-author": () => ({
    why: shownWords(", and has no author, so it won't take it as anyone's"),
    after: [shownWords("start the stores again, as a store gone wrong is")],
  }),
};

/** Those left for one reason, in one store, for one author. */
const alike = ({ row, store, why, isNoted }: LeftRow): ShownWords =>
  shownWords([store, why, authorOf(row), String(isNoted)].join(" "));

/** Each lot of them: the first three by name, how many more, and what they wait for. */
export const leftWords = (left: readonly LeftRow[]): readonly Lines[] =>
  [...Map.groupBy(left, (one) => alike(one)).values()].map((lot) => [
    ...firstOfThem(lot.map((one) => notIn(one, WHY[one.why](one).why))),
    ...lot.slice(0, 1).flatMap((one) => WHY[one.why](one).after),
  ]);
