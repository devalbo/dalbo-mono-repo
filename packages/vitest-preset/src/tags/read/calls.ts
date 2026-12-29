import { type DeepReadonly, defaultBranded, type Inferred } from "dalbo-brands";
import { type ESTree, parseSync, Visitor } from "vite";
import { z } from "zod";
import type { TestFileText } from "#src/tags/tags.contract.ts";

/** The calls that declare a test or a `describe` in a file's text, found in what it parses to, none of it run. */

export type AstNode = DeepReadonly<ESTree.Node>;
/** The nodes of one kind. */
export type AstOf<Type extends AstNode["type"]> = Extract<AstNode, { readonly type: Type }>;
type Offset = AstNode["start"];

const codeWordSchema = defaultBranded("CodeWord", z.string()).schema();
type CodeWord = Inferred<typeof codeWordSchema>;
/** A name, or a string written whole; null for anything else. */
export const wordOf = (node: AstNode): CodeWord | null => {
  if (node.type === "Identifier") return codeWordSchema.parse(node.name);
  return node.type === "Literal" ? (codeWordSchema.safeParse(node.value).data ?? null) : null;
};

/** A declaration, and those it's under, outermost first. */
export interface DeclaringCall {
  readonly on: "describe" | "test";
  readonly start: Offset;
  readonly end: Offset;
  /** What's called, with what gives it: `it.each(rows)`. */
  readonly callee: AstNode;
  readonly args: readonly AstNode[];
  readonly under: readonly DeclaringCall[];
}

const DECLARES = new Map<CodeWord | null, DeclaringCall["on"]>([
  [codeWordSchema.parse("describe"), "describe"],
  [codeWordSchema.parse("suite"), "describe"],
  [codeWordSchema.parse("it"), "test"],
  [codeWordSchema.parse("test"), "test"],
]);
/** These give what declares, and declare nothing themselves: `it.each(rows)` before its title. */
const GIVES = new Set<CodeWord | null>(
  ["each", "for", "skipIf", "runIf", "extend"].map((word) => codeWordSchema.parse(word)),
);

/** The name a call starts from, gone into from its callee: `it`, of `it.skip.each(rows)("…", …)`. */
const startOf = (callee: AstNode): CodeWord | null => {
  if (callee.type === "CallExpression") return startOf(callee.callee);
  if (callee.type === "MemberExpression") return startOf(callee.object);
  return callee.type === "TaggedTemplateExpression" ? startOf(callee.tag) : wordOf(callee);
};
const declares = ({ callee }: AstOf<"CallExpression">): DeclaringCall["on"] | undefined => {
  const gives = callee.type === "MemberExpression" && GIVES.has(wordOf(callee.property));
  return gives ? undefined : DECLARES.get(startOf(callee));
};

/** Where a piece of the code is. */
export type Span = Pick<AstNode, "start" | "end">;
/** Whether what's at `start` to `end` is in what `outer` is given, and not in what gives it: `it.each(rows)`'s rows. */
const isIn = (outer: DeclaringCall, { start, end }: Span): boolean =>
  outer.callee.end <= start && end <= outer.end;

/** A visitor of a file's tree, and the declaring calls it has met. */
interface Collecting {
  readonly found: readonly DeclaringCall[];
  readonly visitor: Visitor;
}
const collecting = (): Collecting => {
  const found: DeclaringCall[] = [];
  const visitor = new Visitor({
    CallExpression: (call) => {
      const on = declares(call);
      if (on === undefined) return;
      const { start, end, callee, arguments: args } = call;
      const under = found.filter((outer) => isIn(outer, call));
      found.push({ on, start, end, callee, args, under });
    },
  });
  return { found, visitor };
};

type CallsFound =
  | { readonly is: "read"; readonly calls: readonly DeclaringCall[] }
  | { readonly is: "stopped"; readonly at: Offset };
/** Every declaring call, in the order they're written; or where the parser first stopped. */
export const declaringCalls = (text: TestFileText): CallsFound => {
  // Parentheses aren't nodes of the tree, so `("a")` is `"a"`.
  const { program, errors } = parseSync("a.ts", text, { lang: "ts", preserveParens: false });
  if (errors.length === 0) {
    const { found, visitor } = collecting();
    visitor.visit(program);
    return { is: "read", calls: found };
  }
  const starts = errors.flatMap(({ labels }) => labels.map(({ start }) => start));
  return { is: "stopped", at: Math.min(text.length, ...starts) };
};
