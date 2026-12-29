import { nonEmptyFreeText } from "dalbo-brands";
import { z } from "zod";
import { keysTwiceIn } from "#src/reading/keysTwice.ts";
import { repoPathSchema } from "#src/report.ts";
import { type ListText, nakedCountSchema, type NakedListIn } from "./naked.contract.ts";

/** naked-types.approved.json, read (slice-038b, Design 5): each file's count, and why where it has to have them. */

export const LIST_FILE = repoPathSchema.parse("naked-types.approved.json");

const listSchema = z.strictObject({
  approval: nonEmptyFreeText("who approved the list, and when"),
  files: z.record(repoPathSchema, nakedCountSchema),
  forGood: z.record(repoPathSchema, nonEmptyFreeText("why the file has to have them")),
});

const readIn = (text: ListText): ReturnType<typeof listSchema.safeParse> => {
  try {
    return listSchema.safeParse(JSON.parse(text));
  } catch {
    throw new Error(`${LIST_FILE}: not JSON`);
  }
};

export const nakedListIn: NakedListIn = (text) => {
  const read = readIn(text);
  if (!read.success) {
    const why = read.error.issues.map(({ path, message }) => `${path.join(" ")} ${message}`);
    throw new Error(`${LIST_FILE}: not as it should be: ${why.join("; ")}`);
  }
  const twice = keysTwiceIn(text);
  if (twice.length > 0)
    throw new Error(`${LIST_FILE}: listed twice, where each is once: ${twice.join(", ")}`);
  const files = new Map(Object.entries(read.data.files));
  const forGood = new Map(Object.entries(read.data.forGood));
  const uncounted = [...forGood.keys()].filter((file) => !files.has(file));
  if (uncounted.length > 0)
    throw new Error(`${LIST_FILE}: for good, and not in files: ${uncounted.join(", ")}`);
  return [...files].map(([file, naked]) => ({
    file: repoPathSchema.parse(file),
    naked,
    forGood: forGood.get(file) ?? null,
  }));
};
