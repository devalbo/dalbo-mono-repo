/** From bfg-mono-repo's packages/testing/game-testing/src/sources/closedSetLists.ts at 7ce6e0de0. */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
  codeUnitOrder,
  createBrandedPositiveIntSchema,
  Ordered,
  orderOf,
} from "@brute-force-games/branded-types";
import type { BrandedNumber } from "@brute-force-games/branded-types";
import { parseSync, Visitor } from "oxc-parser";
import type { ArrayExpressionElement, Comment, Expression, TSType } from "oxc-parser";

/**
 * The duplicate-union check (docs/design-notes/closed-set-checks.md, check C): each closed set is
 * spelled out once, as a string-literal union, a `z.enum` list or a literal list, and everything
 * else derives from that one. Two lists with the same members are one set written twice, unless
 * one says it's a different set that happens to share them: a `distinct set:` comment, with its
 * reason, just above the statement it's in.
 */

/** A line of a source file, the first being 1. */
type LineNumber = BrandedNumber<"LineNumber">;

const lineNumberSchema = createBrandedPositiveIntSchema("LineNumber");

/** Where a list is: its file and line. */
interface ListPlace {
  readonly file: string;
  readonly line: LineNumber;
}

/**
 * A closed set's member: a string, or a number (the user, 2026-10-31: "i agree with check c
 * comparing sets of numbers").
 */
type SetMember = string | number;

/** A set's members by value: strings by code unit, numbers by size (a set is one or the other). */
const BY_VALUE = orderOf("set-members-by-value", (a: SetMember, b: SetMember) =>
  typeof a === "number" && typeof b === "number" ? a - b : codeUnitOrder(String(a), String(b)),
);
type SetMembers = Ordered<SetMember, "set-members-by-value">;

/** `members` as a set's members, by value. */
const setMembersOf = (members: readonly SetMember[]): SetMembers => Ordered.of(BY_VALUE, members);

/** A closed set spelled out in source: where, its members, and whether it says it's distinct. */
interface ClosedSetList extends ListPlace {
  readonly members: SetMembers;
  readonly distinct: boolean;
}

/** One set spelled out more than once: its members, and every place it's written. */
interface RepeatedSet {
  readonly members: SetMembers;
  readonly at: readonly ListPlace[];
}

/** A source file: its path, and its text. */
interface SourceFile {
  readonly path: string;
  readonly text: string;
}

/** The marker a list's statement carries when its set only happens to share another's members. */
const DISTINCT = "distinct set:";

/** A literal's value, if it's a string or a number: a closed set's member; none for any other. */
const memberOfValue = (value: unknown): SetMember | null =>
  typeof value === "string" || typeof value === "number" ? value : null;

/** The member a literal type holds; none for any other type. */
const memberOfType = (type: TSType): SetMember | null =>
  type.type === "TSLiteralType" && type.literal.type === "Literal"
    ? memberOfValue(type.literal.value)
    : null;

/** The member an array element holds; none for any other element. */
const memberOfElement = (element: ArrayExpressionElement): SetMember | null =>
  element !== null && element.type === "Literal" ? memberOfValue(element.value) : null;

/** What a list's values read as: a closed set (two or more, all strings or all numbers), or not. */
type SetRead =
  | { readonly kind: "set"; readonly members: SetMembers }
  | { readonly kind: "not-a-set" };

const NOT_A_SET: SetRead = { kind: "not-a-set" };

const setOf = (values: readonly (SetMember | null)[]): SetRead => {
  const strings = values.filter((each): each is string => typeof each === "string");
  const numbers = values.filter((each): each is number => typeof each === "number");
  const alike = strings.length === values.length || numbers.length === values.length;
  return values.length >= 2 && alike
    ? { kind: "set", members: setMembersOf([...strings, ...numbers]) }
    : NOT_A_SET;
};

/** `expression` without `as …` or `satisfies …` around it. */
const unwrapped = (expression: Expression): Expression =>
  expression.type === "TSAsExpression" || expression.type === "TSSatisfiesExpression"
    ? unwrapped(expression.expression)
    : expression;

/** Whether `callee` is `….enum`, as in `z.enum([...])`. */
const isEnumCall = (callee: Expression): boolean =>
  callee.type === "MemberExpression" &&
  !callee.computed &&
  callee.property.type === "Identifier" &&
  callee.property.name === "enum";

/** The line `offset` is on in `text`. */
const lineAt = (text: string, offset: number): LineNumber =>
  lineNumberSchema.parse(text.slice(0, offset).split("\n").length);

/**
 * Whether the statement starting at `start` in `text` says its set is distinct: a comment with
 * the marker, ending on the line just above it (or on its own line).
 */
const saysDistinct = (text: string, comments: readonly Comment[], start: number): boolean => {
  const line = lineAt(text, start);
  return comments.some(
    (comment) =>
      comment.value.includes(DISTINCT) &&
      comment.end <= start &&
      lineAt(text, comment.end) >= line - 1,
  );
};

/** Every closed-set list `file` spells out. */
const closedSetListsIn = ({ path, text }: SourceFile): readonly ClosedSetList[] => {
  const { program, comments } = parseSync(path, text);
  const found: { readonly start: number; readonly members: SetMembers }[] = [];
  const keep = (start: number, read: SetRead): void => {
    if (read.kind === "set") {
      found.push({ start, members: read.members });
    }
  };
  new Visitor({
    TSUnionType: (node) => {
      keep(node.start, setOf(node.types.map(memberOfType)));
    },
    CallExpression: (node) => {
      const [first] = node.arguments;
      if (isEnumCall(node.callee) && first?.type === "ArrayExpression") {
        keep(node.start, setOf(first.elements.map(memberOfElement)));
      }
    },
    VariableDeclarator: (node) => {
      const init = node.init === null ? null : unwrapped(node.init);
      if (init?.type === "ArrayExpression") {
        keep(node.start, setOf(init.elements.map(memberOfElement)));
      }
    },
  }).visit(program);
  return found.map(({ start, members }) => {
    // The top-level statement it's in: the last to start at or before it.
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
const repeatedSetsIn = (lists: readonly ClosedSetList[]): readonly RepeatedSet[] => {
  const bySet = new Map<string, RepeatedSet>();
  for (const { file, line, members, distinct } of lists) {
    const key = JSON.stringify(members.items);
    const seen = bySet.get(key);
    if (!distinct) {
      bySet.set(key, { members, at: [...(seen === undefined ? [] : seen.at), { file, line }] });
    }
  }
  return [...bySet.values()].filter(({ at }) => at.length > 1);
};

/** Every TypeScript source under `dir` (no declaration files), each read. */
const sourceFilesUnder = (dir: string): readonly SourceFile[] =>
  readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((file) => /\.tsx?$/u.test(file) && !file.endsWith(".d.ts"))
    .toSorted()
    .map((file) => ({ path: join(dir, file), text: readFileSync(join(dir, file), "utf8") }));

export type {
  ClosedSetList,
  LineNumber,
  ListPlace,
  RepeatedSet,
  SetMember,
  SetMembers,
  SourceFile,
};
export { closedSetListsIn, lineNumberSchema, repeatedSetsIn, setMembersOf, sourceFilesUnder };
