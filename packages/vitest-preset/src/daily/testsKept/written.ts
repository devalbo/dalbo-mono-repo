import { z } from "zod";
import { type AstNode, type DeclaringCall, nodesOf, partOf, wordOf } from "#src/tags/calls.ts";
import { taggedCalls, tagWords } from "#src/tags/inTypeScript.ts";
import { typeByFolder } from "#src/tags/places.ts";
import type { TestFileText } from "#src/tags/tags.contract.ts";
import { levelOf } from "./level.ts";
import { testNameSchema, type TestsWritten } from "./testsKept.contract.ts";

/** The tests written in a TypeScript file, a row of a table each, none of them run (slice-047f, Design 3). */

/** What's inside `as const` and `satisfies`. */
const plain = (node: AstNode): AstNode => {
  const [inner] = nodesOf(node, "expression");
  return inner !== undefined && ["TSAsExpression", "TSSatisfiesExpression"].includes(node.type)
    ? plain(inner)
    : node;
};
const tableSchema = z.enum(["each", "for"]);
const isTable = (callee: AstNode) =>
  callee.type === "MemberExpression" &&
  tableSchema.safeParse(wordOf(partOf(callee, "property"))).success;

const headingSchema = z.object({ value: z.object({ cooked: z.string() }) });
/** The rows of a table in backquotes: what's put in it, by the columns its first line names. */
const rowsInText = (table: AstNode) => {
  const [quasi] = nodesOf(table, "quasi");
  if (quasi === undefined) return 1;
  const heading = headingSchema.safeParse(nodesOf(quasi, "quasis")[0]).data?.value.cooked ?? "";
  return nodesOf(quasi, "expressions").length / heading.split("|").length;
};
/** How many tests a declaring call makes of one: a row each of a table written there, and 1 for any other. */
const rowsOf = ({ callee }: Pick<DeclaringCall, "callee">) => {
  if (callee.type === "TaggedTemplateExpression")
    return nodesOf(callee, "tag").some((tag) => isTable(tag)) ? rowsInText(callee) : 1;
  if (callee.type !== "CallExpression" || !nodesOf(callee, "callee").some((one) => isTable(one)))
    return 1;
  const [table] = nodesOf(callee, "arguments").map((given) => plain(given));
  return table?.type === "ArrayExpression" ? nodesOf(table, "elements").length : 1;
};

/** A title as it's written: a string's own words, or the code that gives it. */
const titleOf = ({ args: [title] }: DeclaringCall, text: TestFileText) => {
  if (title === undefined) return "";
  return wordOf(title) ?? text.slice(title.start, title.end);
};

export const writtenInTypeScript: TestsWritten = (file, text) => {
  const read = taggedCalls(text);
  if (read.is === "does-not-parse") return { is: "does-not-parse", file };
  const tagsOf = new Map(
    read.calls.map(({ call, tags }) => [call, tagWords(tags).map(({ tag }) => tag)]),
  );
  const tests = [...tagsOf.keys()]
    .filter(({ on }) => on === "test")
    .flatMap((call) => {
      const all = [...call.under, call];
      const test = {
        name: testNameSchema.parse(all.map((one) => titleOf(one, text)).join(" > ")),
        ...levelOf(
          all.flatMap((one) => tagsOf.get(one) ?? []),
          typeByFolder(file),
        ),
      };
      const many = all.reduce((rows, one) => rows * rowsOf(one), 1);
      return Array.from({ length: many }, () => test);
    });
  return { is: "read", tests: { file, tests } };
};
