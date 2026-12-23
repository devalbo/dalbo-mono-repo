import { z } from "zod";
import {
  type AstNode,
  type DeclaringCall,
  declaringCalls,
  nodesOf,
  partOf,
  wordOf,
} from "./calls.ts";
import {
  lineNumberSchema,
  type Tagged,
  type TaggedInTypeScript,
  type TestFileText,
  writtenTagSchema,
} from "./tags.contract.ts";

/** Every test and `describe` in a TypeScript file, each with the tags its options write out (slice-031f, TAG-03). */

/** The line an offset in the text is on. */
export const linesOf = (text: TestFileText): ((offset: number) => Tagged["line"]) => {
  const ends = [...text.matchAll(/\n/gu)].map(({ index }) => index);
  return (offset) => {
    const after = ends.findIndex((end) => end >= offset);
    return lineNumberSchema.parse((after === -1 ? ends.length : after) + 1);
  };
};

const RUNS = ["ArrowFunctionExpression", "FunctionExpression"];

/** A call's `tags`, or the node that hides them: a list not of plain strings, or options not written out here. */
const tagsOf = ({ args }: DeclaringCall): { readonly tags: readonly AstNode[] } | AstNode => {
  const [, second, third] = args;
  if (second === undefined) return { tags: [] };
  if (second.type !== "ObjectExpression") {
    const given = !RUNS.includes(second.type) && third !== undefined && RUNS.includes(third.type);
    return given ? second : { tags: [] };
  }
  const options = nodesOf(second, "properties");
  const spread = options.find(({ type }) => type === "SpreadElement");
  const tags = options.find((option) => wordOf(partOf(option, "key")) === "tags");
  if (tags === undefined) return spread ?? { tags: [] };
  const lists = nodesOf(tags, "value").filter(({ type }) => type === "ArrayExpression");
  const words = lists.flatMap((list) => nodesOf(list, "elements"));
  const plain = words.every((word) => word.type === "Literal" && wordOf(word) !== null);
  return lists.length === 1 && plain ? { tags: words } : tags;
};

/** Where the parser stopped, as it says. */
const parserErrorSchema = z.object({ pos: z.number() });

export const taggedInTypeScript: TaggedInTypeScript = (file, text) => {
  const lineOf = linesOf(text);
  try {
    const read = declaringCalls(text).map((call) => ({ call, tags: tagsOf(call) }));
    return {
      is: "read",
      tagged: read.map(({ call: { on, start, under }, tags }) => ({
        file,
        line: lineOf(start),
        on,
        tags:
          "tags" in tags
            ? tags.tags.map((word) => ({
                tag: writtenTagSchema.parse(wordOf(word)),
                line: lineOf(word.start),
              }))
            : [],
        under: under.map((outer) => lineOf(outer.start)),
      })),
      notRead: read.flatMap(({ tags }) => ("tags" in tags ? [] : [lineOf(tags.start)])),
    };
  } catch (thrown) {
    // Any other error is a fault of this reader's own, and is thrown on.
    return { is: "does-not-parse", line: lineOf(parserErrorSchema.parse(thrown).pos) };
  }
};
