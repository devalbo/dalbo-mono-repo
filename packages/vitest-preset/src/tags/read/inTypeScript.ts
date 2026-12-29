import { type AstNode, type AstOf, type DeclaringCall, declaringCalls, wordOf } from "./calls.ts";
import {
  lineNumberSchema,
  type Tagged,
  type TaggedInTypeScript,
  type TestFileText,
  writtenTagSchema,
} from "#src/tags/tags.contract.ts";

/** Every test and `describe` in a TypeScript file, each with the tags its options write out (slice-031f, TAG-03). */

/** The line an offset in the text is on. */
export const linesOf = (text: TestFileText): ((offset: AstNode["start"]) => Tagged["line"]) => {
  const ends = [...text.matchAll(/\n/gu)].map(({ index }) => index);
  return (offset) => {
    const after = ends.findIndex((end) => end >= offset);
    return lineNumberSchema.parse((after === -1 ? ends.length : after) + 1);
  };
};

interface TagWritten {
  readonly tag: Tagged["tags"][number]["tag"];
  readonly start: AstNode["start"];
}
/** A call's `tags`, or the node that hides them: a list not of plain strings, or with an empty one, or options not written out here. */
type TagsWritten =
  | { readonly is: "read"; readonly tags: readonly TagWritten[] }
  | { readonly is: "hidden"; readonly by: AstNode };
const NONE: TagsWritten = { is: "read", tags: [] };

/** Whether a call's second argument is the test itself, and not its options. */
const isTheTest = (second: AstNode, third: AstNode | undefined): boolean =>
  // With a third, the second is its options, but where it's the test itself and the third its time limit.
  third === undefined ||
  second.type === "ArrowFunctionExpression" ||
  second.type === "FunctionExpression" ||
  third.type === "Literal";

const wordsIn = (
  word: AstOf<"ArrayExpression">["elements"][number],
): readonly (TagWritten | null)[] => {
  if (word === null) return [];
  const tag = word.type === "Literal" ? writtenTagSchema.safeParse(wordOf(word)).data : undefined;
  return [tag === undefined ? null : { tag, start: word.start }];
};
const tagsIn = (
  option: Extract<AstOf<"ObjectExpression">["properties"][number], { readonly type: "Property" }>,
): TagsWritten => {
  if (option.value.type !== "ArrayExpression") return { is: "hidden", by: option };
  const words = option.value.elements.flatMap((word) => wordsIn(word));
  const tags = words.filter((word) => word !== null);
  return tags.length === words.length ? { is: "read", tags } : { is: "hidden", by: option };
};

const tagsOf = ({ args: [, second, third] }: DeclaringCall): TagsWritten => {
  if (second === undefined) return NONE;
  if (second.type !== "ObjectExpression")
    return isTheTest(second, third) ? NONE : { is: "hidden", by: second };
  const named = second.properties.filter((option) => option.type === "Property");
  const tags = named.find(({ key }) => wordOf(key) === "tags");
  if (tags !== undefined) return tagsIn(tags);
  const spread = second.properties.find(({ type }) => type === "SpreadElement");
  return spread === undefined ? NONE : { is: "hidden", by: spread };
};

/** Each declaring call with its tags as they're written, or the node that hides them. */
type TaggedCalls =
  | {
      readonly is: "read";
      readonly calls: readonly { readonly call: DeclaringCall; readonly tags: TagsWritten }[];
    }
  | { readonly is: "does-not-parse"; readonly line: Tagged["line"] };
export const taggedCalls = (text: TestFileText): TaggedCalls => {
  const found = declaringCalls(text);
  return found.is === "stopped"
    ? { is: "does-not-parse", line: linesOf(text)(found.at) }
    : { is: "read", calls: found.calls.map((call) => ({ call, tags: tagsOf(call) })) };
};
/** The tags themselves, none where they can't be read. */
export const tagWords = (written: TagsWritten): readonly TagWritten[] =>
  written.is === "read" ? written.tags : [];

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
      title: null,
      tags: tagWords(tags).map((word) => ({ tag: word.tag, line: lineOf(word.start) })),
      under: under.map((outer) => lineOf(outer.start)),
    })),
    notRead: read.calls.flatMap(({ tags }) => (tags.is === "read" ? [] : [lineOf(tags.by.start)])),
  };
};
