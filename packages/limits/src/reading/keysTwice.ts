import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import type { Argv } from "#src/report.ts";

/** Each key that's in one object of a JSON text twice (slice-038b): JSON keeps the last and says nothing, so it's looked for in the text. */

/** A key with its colon, a text, or a brace: all it takes to tell which keys are in one object. */
const TOKEN = /"(?:[^"\\]|\\.)*"(?<key>\s*:)?|[{}]/gu;

const keySchema = defaultBranded("ListKey", z.string()).schema();
export type ListKey = Inferred<typeof keySchema>;

/** The keys met so far in one object: whether each asked of was met before, and it's met from then on. */
const keysMet = () => {
  const met = new Set<ListKey>();
  return (key: ListKey) => {
    const before = met.has(key);
    met.add(key);
    return before;
  };
};

export const keysTwiceIn = (text: Argv[number]): readonly ListKey[] => {
  const within: ReturnType<typeof keysMet>[] = [];
  const twice: ListKey[] = [];
  for (const { 0: token, groups } of text.matchAll(TOKEN)) {
    if (token === "{") within.push(keysMet());
    if (token === "}") within.pop();
    if (groups?.key !== undefined) {
      const key = keySchema.parse(JSON.parse(token.slice(0, token.lastIndexOf('"') + 1)));
      if (within.at(-1)?.(key) === true) twice.push(key);
    }
  }
  return twice;
};
