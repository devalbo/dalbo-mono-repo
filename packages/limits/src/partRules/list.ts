import { type ShownWords, shownWords } from "dalbo-brands";
import { type JsonRead, readJson, type ReadText } from "#src/reading/ports.ts";
import { keysTwiceIn } from "#src/reading/keysTwice.ts";
import { repoPathSchema } from "#src/report.ts";
import { type PartList, partListSchema } from "./parts.contract.ts";

/** part-rules.approved.json, read (slice-063, Design 4). */

export const LIST_FILE = repoPathSchema.parse("part-rules.approved.json");

/** Each file with one package twice in its row: it would count as two uses. */
const packagesTwiceIn = ({ files }: PartList): readonly ShownWords[] =>
  Object.entries(files)
    .filter(([, packages]) => new Set(packages).size < packages.length)
    .map(([file]) => shownWords(`a package of ${file}'s`));

/** The list, or why it can't be used: a file, a field or a file's package that's there twice is refused, since JSON would keep the last and say nothing. */
export const partListIn = (readText: ReadText): JsonRead<PartList> => {
  const read = readJson(readText, LIST_FILE, partListSchema);
  const keys = keysTwiceIn(readText(LIST_FILE) ?? "");
  if (read.kind === "unusable") return read;
  const twice = [...keys, ...packagesTwiceIn(read.value)];
  return twice.length === 0
    ? read
    : {
        kind: "unusable",
        why: shownWords(`${LIST_FILE}: listed twice, where each is once: ${twice.join(", ")}`),
      };
};
