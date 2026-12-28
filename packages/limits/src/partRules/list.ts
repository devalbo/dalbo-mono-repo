import { shownWords } from "dalbo-brands";
import { type JsonRead, readJson, type ReadText } from "#src/reading/ports.ts";
import { keysTwiceIn } from "#src/reading/keysTwice.ts";
import { repoPathSchema } from "#src/report.ts";
import { type PartList, partListSchema } from "./parts.contract.ts";

/** part-rules.approved.json, read (slice-063, Design 4). */

export const LIST_FILE = repoPathSchema.parse("part-rules.approved.json");

/** The list, or why it can't be used: a file or a field that's there twice is refused, since JSON would keep the last and say nothing. */
export const partListIn = (readText: ReadText): JsonRead<PartList> => {
  const read = readJson(readText, LIST_FILE, partListSchema);
  const twice = keysTwiceIn(readText(LIST_FILE) ?? "");
  return read.kind === "unusable" || twice.length === 0
    ? read
    : {
        kind: "unusable",
        why: shownWords(`${LIST_FILE}: listed twice, where each is once: ${twice.join(", ")}`),
      };
};
