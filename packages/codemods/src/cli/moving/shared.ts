import { shownWords, type ShownWords } from "dalbo-brands";
import { timesOf, under } from "#src/cli/words.ts";
import type { Saving } from "#src/codemod.contract.ts";
import type { MovingReport } from "#src/moving.contract.ts";
import type { Text } from "#src/sweeps/code.ts";

/** What a rename and a move both say: the files that change, and what's left for a person (slice-064b). */

type Mention = MovingReport["mentions"][number];

const WHERE: Readonly<Record<Mention["in"], Text>> = {
  string: "in a string",
  key: "a key of an object with no type written, whose value may be lost",
  "by-place": "a path worked out from where the file is",
  "own-index":
    "from its own package's index, which gives this file in turn: take it from the file that has it",
  comment: "in a comment",
  text: "in its text",
};
/** What may well compile as it's left, and mean something else. */
const MAY_COMPILE: ReadonlySet<Mention["in"]> = new Set<Mention["in"]>([
  "string",
  "key",
  "by-place",
  "own-index",
]);

const mentionSaid = ({ file, line, in: where }: Mention): ShownWords =>
  shownWords(`  ${file}:${line}: ${WHERE[where]}`);

/** What's left for a person: what may compile and mean something else, and then the rest. */
export const mentionsSaid = (mentions: MovingReport["mentions"]): readonly ShownWords[] => [
  ...under(
    "left as they are, and may well compile, so look at each of these",
    mentions.filter((each) => MAY_COMPILE.has(each.in)).map((each) => mentionSaid(each)),
  ),
  ...under(
    "left as they are, in words",
    mentions.filter((each) => !MAY_COMPILE.has(each.in)).map((each) => mentionSaid(each)),
  ),
];

const did = (saving: Saving) => (saving === "writes" ? "changed" : "would change");

export const changedSaid = ({
  changed,
  saving,
}: Pick<MovingReport, "changed" | "saving">): readonly ShownWords[] => {
  const places = changed.reduce((sum, each) => sum + each.places, 0);
  return [
    shownWords(`${did(saving)} ${timesOf(places, "place")} in ${timesOf(changed.length, "file")}`),
    ...changed.map((each) => shownWords(`  ${each.file}: ${each.places}`)),
  ];
};
