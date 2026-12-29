import { z } from "zod";
import { type AstNode, type AstOf, type DeclaringCall, wordOf } from "#src/tags/read/calls.ts";
import { taggedCalls, tagWords } from "#src/tags/read/inTypeScript.ts";
import { typeByFolder } from "#src/tags/places.ts";
import type { TestFileText } from "#src/tags/tags.contract.ts";
import { levelOf } from "./level.ts";
import { testNameSchema, type TestsWritten } from "./testsKept.contract.ts";

/** The tests written in a TypeScript file, a row of a table each, none of them run (slice-047f, Design 3). */

/** What's inside `as const` and `satisfies`. */
const plain = (node: AstNode): AstNode =>
  node.type === "TSAsExpression" || node.type === "TSSatisfiesExpression"
    ? plain(node.expression)
    : node;
const tableSchema = z.enum(["each", "for"]);
const isTable = (callee: AstNode) =>
  callee.type === "MemberExpression" && tableSchema.safeParse(wordOf(callee.property)).success;

/** The rows of a table in backquotes: what's put in it, by the columns its first line names. */
const rowsInText = ({ quasi: { quasis, expressions } }: AstOf<"TaggedTemplateExpression">) =>
  quasis.slice(0, 1).reduce((_, { value }) => expressions.length / value.raw.split("|").length, 0);
/** How many tests a declaring call makes of one: a row each of a table written there, and 1 for any other. */
const rowsOf = ({ callee }: Pick<DeclaringCall, "callee">) => {
  if (callee.type === "TaggedTemplateExpression")
    return isTable(callee.tag) ? rowsInText(callee) : 1;
  if (callee.type !== "CallExpression" || !isTable(callee.callee)) return 1;
  const [table] = callee.arguments.map((given) => plain(given));
  // A hole is no row.
  return table?.type === "ArrayExpression"
    ? table.elements.filter((element) => element !== null).length
    : 1;
};

/** A title as it's written: a string's own words, or the code that gives it; one with none is still listed, by its file. */
const titleOf = ({ args: [title] }: DeclaringCall, text: TestFileText) => {
  if (title === undefined) return "(no title)";
  return wordOf(title) ?? text.slice(title.start, title.end);
};

export const writtenInTypeScript: TestsWritten = (file, text) => {
  const read = taggedCalls(text);
  if (read.is === "does-not-parse") return { is: "does-not-parse", file };
  const tests = read.calls
    .filter(({ call }) => call.on === "test")
    .flatMap(({ call }) => {
      const all = [...call.under, call];
      const test = {
        name: testNameSchema.parse(all.map((one) => titleOf(one, text)).join(" > ")),
        ...levelOf(
          // In the order they're written, so its own come after those of what it's under.
          read.calls
            .filter((one) => all.includes(one.call))
            .flatMap(({ tags }) => tagWords(tags).map(({ tag }) => tag)),
          typeByFolder(file),
        ),
      };
      const many = all.reduce((rows, one) => rows * rowsOf(one), 1);
      return Array.from({ length: many }, () => test);
    });
  return { is: "read", tests: { file, tests } };
};
