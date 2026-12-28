import { defaultBranded, type Inferred } from "dalbo-brands";
import { type ESTree, parseSync } from "vite";
import { z } from "zod";
import type { TestFileText } from "./tags.contract.ts";

/** The calls that declare a test or a `describe` in a file's text, found in what it parses to, none of it run. */

/** A node of the tree, as far as this looks. */
export type AstNode = Pick<ESTree.Node, "type" | "start" | "end">;
type Offset = AstNode["start"];
export const isNode = (value: unknown): value is AstNode =>
  typeof value === "object" &&
  value !== null &&
  "type" in value &&
  typeof value.type === "string" &&
  "start" in value &&
  typeof value.start === "number" &&
  "end" in value &&
  typeof value.end === "number";

/** Each part of a node that's looked at. */
type PartName =
  | "arguments"
  | "callee"
  | "elements"
  | "expression"
  | "expressions"
  | "key"
  | "name"
  | "object"
  | "properties"
  | "property"
  | "quasi"
  | "quasis"
  | "tag"
  | "value";
/** What a node has by `name`; undefined where it has none. */
export const partOf = (node: AstNode, name: PartName): unknown =>
  new Map(Object.entries(node)).get(name);
export const nodesOf = (node: AstNode, name: PartName): readonly AstNode[] => {
  const part = partOf(node, name);
  return [part].flat().filter((one) => isNode(one));
};
const codeWordSchema = defaultBranded("CodeWord", z.string()).schema();
export type CodeWord = Inferred<typeof codeWordSchema>;
/** A name, or a string written whole; null for anything else. */
export const wordOf = (value: unknown): CodeWord | null => {
  if (!isNode(value) || !(value.type === "Identifier" || value.type === "Literal")) return null;
  const word = partOf(value, value.type === "Identifier" ? "name" : "value");
  return codeWordSchema.safeParse(word).data ?? null;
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

/** Where a call goes on from, inwards: `it.skip`, of `it.skip.each`. */
const GOES_ON_FROM: readonly PartName[] = ["callee", "object", "tag"];
/** The name a call starts from: `it`, of `it.skip.each(rows)("…", …)`. */
const startOf = (callee: AstNode): CodeWord | null => {
  const [inner] = GOES_ON_FROM.flatMap((name) => nodesOf(callee, name));
  return inner === undefined ? wordOf(callee) : startOf(inner);
};
const declares = (call: AstNode): DeclaringCall["on"] | undefined => {
  const [callee] = nodesOf(call, "callee").filter(
    (one) => !(one.type === "MemberExpression" && GIVES.has(wordOf(partOf(one, "property")))),
  );
  return callee === undefined ? undefined : DECLARES.get(startOf(callee));
};

/** Every declaring call, in the order they're written; or where the parser first stopped. */
export const declaringCalls = (
  text: TestFileText,
): { readonly calls: readonly DeclaringCall[] } | { readonly stoppedAt: Offset } => {
  // Parentheses aren't nodes of the tree, so `("a")` is `"a"`.
  const { program, errors } = parseSync("a.ts", text, { lang: "ts", preserveParens: false });
  if (errors.length > 0) {
    const starts = errors.flatMap(({ labels }) => labels.map(({ start }) => start));
    return { stoppedAt: Math.min(text.length, ...starts) };
  }
  const found: DeclaringCall[] = [];
  const visit = (value: unknown, under: readonly DeclaringCall[]): void => {
    if (Array.isArray(value)) {
      for (const each of value) visit(each, under);
      return;
    }
    if (!isNode(value)) return;
    const on = value.type === "CallExpression" ? declares(value) : undefined;
    const [callee] = nodesOf(value, "callee");
    if (on === undefined || callee === undefined) {
      for (const part of Object.values(value)) visit(part, under);
      return;
    }
    const call = {
      on,
      start: value.start,
      end: value.end,
      callee,
      args: nodesOf(value, "arguments"),
      under,
    };
    found.push(call);
    visit(callee, under);
    visit(call.args, [...under, call]);
  };
  visit(program, []);
  return { calls: found };
};
