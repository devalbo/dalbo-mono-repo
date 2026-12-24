/** From bfg-mono-repo's packages/testing/game-testing/src/sources/closedSetLists.ts at 7ce6e0de0. */
import { counted, defaultBranded } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import type { FileText, RepoPath } from "dalbo-limits";
import { parseSync, Visitor } from "oxc-parser";
import type { ArrayExpressionElement, Comment, Expression, Span, TSType } from "oxc-parser";
import { z } from "zod";

/**
 * The closed sets a source spells out: a union of literals, a `z.enum` or `z.literal` list or a list of literals. Each set is spelled
 * out once, and everything else derives from that one. Two lists with the same members are one set written twice,
 * unless one says it's a different set that happens to share them: a `distinct set:` comment, with its reason, just
 * above the statement it's in.
 */

const lineSchema = counted("the line a closed set starts on", z.number().int().positive());

/** Two or more words, or two or more numbers, in order: what a closed set has in it. */
const membersSchema = z.union([
  z
    .array(defaultBranded("SetWord", z.string()).schema())
    .min(2)
    .transform((words) => words.toSorted()),
  z
    .array(defaultBranded("SetNumber", z.number()).schema())
    .min(2)
    .transform((numbers) => numbers.toSorted((a, b) => a - b)),
]);
type SetMembers = z.output<typeof membersSchema>;

/** Where a list is. */
export interface ListPlace {
  readonly file: RepoPath;
  readonly line: Inferred<typeof lineSchema>;
}

/** A closed set spelled out in source: where, its members, and whether it says it's distinct. */
export interface ClosedSetList extends ListPlace {
  readonly members: SetMembers;
  readonly distinct: boolean;
}

/** One set spelled out more than once: its members, and every place it's written. */
export interface RepeatedSet {
  readonly members: SetMembers;
  readonly at: readonly ListPlace[];
}

/** A source file: its path, and its text. */
export interface SourceFile {
  readonly path: RepoPath;
  readonly text: FileText;
}

/** The marker a list's statement carries when its set only happens to share another's members. */
const DISTINCT = "distinct set:";

/** The value a literal type holds; null, which is in no set, for any other type. */
const valueOfType = (type: TSType): unknown =>
  type.type === "TSLiteralType" && type.literal.type === "Literal" ? type.literal.value : null;

/** The value an array's element holds; null for any that isn't a literal. */
const valueOfElement = (element: ArrayExpressionElement): unknown =>
  element?.type === "Literal" ? element.value : null;

/** `expression` without `as …` or `satisfies …` around it. */
const unwrapped = (expression: Expression): Expression =>
  expression.type === "TSAsExpression" || expression.type === "TSSatisfiesExpression"
    ? unwrapped(expression.expression)
    : expression;

/** Whether `callee` is `….enum` or `….literal`, as in `z.enum([...])` and `z.literal([...])`. */
const isListCall = (callee: Expression): boolean =>
  callee.type === "MemberExpression" &&
  !callee.computed &&
  callee.property.type === "Identifier" &&
  (callee.property.name === "enum" || callee.property.name === "literal");

/** The line `offset` is on in `text`. */
const lineAt = (text: FileText, offset: Span["start"]): ListPlace["line"] =>
  lineSchema.parse(text.slice(0, offset).split("\n").length);

/** Whether a comment with the marker ends on the line above `start`, or on its own line. */
const saysDistinct = (
  text: FileText,
  comments: readonly Comment[],
  start: Span["start"],
): boolean => {
  const line = lineAt(text, start);
  return comments.some(
    (comment) =>
      comment.value.includes(DISTINCT) &&
      comment.end <= start &&
      lineAt(text, comment.end) >= line - 1,
  );
};

/** Every closed set `file` spells out, or null where it doesn't parse. */
export const closedSetListsIn = ({ path, text }: SourceFile): readonly ClosedSetList[] | null => {
  const { program, comments, errors } = parseSync(path, text);
  if (errors.length > 0) return null;
  const found: { readonly start: Span["start"]; readonly members: SetMembers }[] = [];
  const keep = (start: Span["start"], values: readonly unknown[]): void => {
    const read = membersSchema.safeParse(values);
    if (read.success) found.push({ start, members: read.data });
  };
  new Visitor({
    TSUnionType: (node) => {
      keep(node.start, node.types.map(valueOfType));
    },
    CallExpression: (node) => {
      const [first] = node.arguments;
      if (isListCall(node.callee) && first?.type === "ArrayExpression")
        keep(node.start, first.elements.map(valueOfElement));
    },
    VariableDeclarator: (node) => {
      const init = node.init === null ? null : unwrapped(node.init);
      if (init?.type === "ArrayExpression") keep(node.start, init.elements.map(valueOfElement));
    },
  }).visit(program);
  return found.map(({ start, members }) => {
    const statement = Math.max(
      0,
      ...program.body.filter((each) => each.start <= start).map((each) => each.start),
    );
    return {
      file: path,
      line: lineAt(text, start),
      members,
      distinct: saysDistinct(text, comments, statement),
    };
  });
};

/** The sets `lists` spell out more than once, leaving out each list that says it's distinct. */
export const repeatedSetsIn = (lists: readonly ClosedSetList[]): readonly RepeatedSet[] =>
  [
    ...Map.groupBy(
      lists.filter(({ distinct }) => !distinct),
      ({ members }) => JSON.stringify(members),
    ).values(),
  ].flatMap((same) =>
    same
      .slice(0, 1)
      .flatMap(({ members }) =>
        same.length > 1 ? [{ members, at: same.map(({ file, line }) => ({ file, line })) }] : [],
      ),
  );
