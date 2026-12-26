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
export const linesOf = (text: TestFileText): ((offset: AstNode["start"]) => Tagged["line"]) => {
  const ends = [...text.matchAll(/\n/gu)].map(({ index }) => index);
  return (offset) => {
    const after = ends.findIndex((end) => end >= offset);
    return lineNumberSchema.parse((after === -1 ? ends.length : after) + 1);
  };
};

const RUNS = ["ArrowFunctionExpression", "FunctionExpression"];

/** A call's `tags`, or the node that hides them: a list not of plain strings, or with an empty one, or options not written out here. */
const tagsOf = ({ args }: DeclaringCall): { readonly tags: readonly AstNode[] } | AstNode => {
  const [, second, third] = args;
  if (second === undefined) return { tags: [] };
  if (second.type !== "ObjectExpression") {
    // With a third, the second is its options, but where it's the test itself and the third its time limit.
    const isTheTest = third === undefined || RUNS.includes(second.type) || third.type === "Literal";
    return isTheTest ? { tags: [] } : second;
  }
  const options = nodesOf(second, "properties");
  const spread = options.find(({ type }) => type === "SpreadElement");
  const tags = options.find((option) => wordOf(partOf(option, "key")) === "tags");
  if (tags === undefined) return spread ?? { tags: [] };
  const lists = nodesOf(tags, "value").filter(({ type }) => type === "ArrayExpression");
  const words = lists.flatMap((list) => nodesOf(list, "elements"));
  const plain = words.every((word) => word.type === "Literal" && (wordOf(word) ?? "") !== "");
  return lists.length === 1 && plain ? { tags: words } : tags;
};

/** Each declaring call with its tags as they're written, or the node that hides them. */
type TaggedCalls =
  | {
      readonly is: "read";
      readonly calls: readonly {
        readonly call: DeclaringCall;
        readonly tags: ReturnType<typeof tagsOf>;
      }[];
    }
  | { readonly is: "does-not-parse"; readonly line: Tagged["line"] };
export const taggedCalls = (text: TestFileText): TaggedCalls => {
  const found = declaringCalls(text);
  return "stoppedAt" in found
    ? { is: "does-not-parse", line: linesOf(text)(found.stoppedAt) }
    : { is: "read", calls: found.calls.map((call) => ({ call, tags: tagsOf(call) })) };
};
/** The tags themselves, none where they can't be read. */
export const tagWords = (tags: ReturnType<typeof tagsOf>) =>
  "tags" in tags
    ? tags.tags.map((word) => ({ word, tag: writtenTagSchema.parse(wordOf(word)) }))
    : [];

export const taggedInTypeScript: TaggedInTypeScript = (file, text) => {
  const lineOf = linesOf(text);
  const read = taggedCalls(text);
  if (read.is === "does-not-parse") return read;
  return {
    is: "read",
    tagged: read.calls.map(({ call: { on, start, under }, tags }) => ({
      file,
      line: lineOf(start),
      on,
      tags: tagWords(tags).map(({ word, tag }) => ({ tag, line: lineOf(word.start) })),
      under: under.map((outer) => lineOf(outer.start)),
    })),
    notRead: read.calls.flatMap(({ tags }) => ("tags" in tags ? [] : [lineOf(tags.start)])),
  };
};
