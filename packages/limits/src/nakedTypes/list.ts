import { defaultBranded, type Inferred, nonEmptyFreeText } from "dalbo-brands";
import { z } from "zod";
import { repoPathSchema } from "#src/report.ts";
import { type ListText, nakedCountSchema, type NakedListIn } from "./naked.contract.ts";

/** naked-types.approved.json, read (slice-038b, Design 5): each file's count, and why where it has to have them. */

export const LIST_FILE = repoPathSchema.parse("naked-types.approved.json");

const listSchema = z.strictObject({
  approval: nonEmptyFreeText("who approved the list, and when"),
  files: z.record(repoPathSchema, nakedCountSchema),
  forGood: z.record(repoPathSchema, nonEmptyFreeText("why the file has to have them")),
});

/** A key with its colon, a text, or a brace: all it takes to tell which keys are in one object. */
const TOKEN = /"(?:[^"\\]|\\.)*"(?<key>\s*:)?|[{}]/gu;

const keySchema = defaultBranded("ListKey", z.string()).schema();
type ListKey = Inferred<typeof keySchema>;

/** The keys met so far in one object: whether each asked of was met before, and it's met from then on. */
const keysMet = () => {
  const met = new Set<ListKey>();
  return (key: ListKey) => {
    const before = met.has(key);
    met.add(key);
    return before;
  };
};

/** Each key that's in one object twice: JSON keeps the last and says nothing, so it's looked for in the text. */
const twiceIn = (text: ListText): readonly ListKey[] => {
  const within: ReturnType<typeof keysMet>[] = [];
  const twice: ListKey[] = [];
  for (const { 0: token, groups } of text.matchAll(TOKEN)) {
    if (token === "{") within.push(keysMet());
    if (token === "}") within.pop();
    if (groups?.["key"] !== undefined) {
      const key = keySchema.parse(JSON.parse(token.slice(0, token.lastIndexOf('"') + 1)));
      if (within.at(-1)?.(key) === true) twice.push(key);
    }
  }
  return twice;
};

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
  const twice = twiceIn(text);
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
