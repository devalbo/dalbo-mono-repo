import { parseSync } from "vite";
import type { TestFileText } from "./tags.contract.ts";

/** The calls that declare a test or a `describe` in a file's text, found in what it parses to, none of it run. */

/** A node of the tree, as far as this looks. */
export interface AstNode {
  readonly type: string;
  readonly start: number;
  readonly end: number;
}
export const isNode = (value: unknown): value is AstNode =>
  typeof value === "object" &&
  value !== null &&
  "type" in value &&
  typeof value.type === "string" &&
  "start" in value &&
  typeof value.start === "number" &&
  "end" in value &&
  typeof value.end === "number";

/** What a node has by `name`; undefined where it has none. */
export const partOf = (node: AstNode, name: string): unknown =>
  new Map(Object.entries(node)).get(name);
export const nodesOf = (node: AstNode, name: string): readonly AstNode[] => {
  const part = partOf(node, name);
  return [part].flat().filter((one) => isNode(one));
};
/** A name, or a string written whole; null for anything else. */
export const wordOf = (value: unknown): string | null => {
  if (!isNode(value)) return null;
  const word = partOf(value, value.type === "Identifier" ? "name" : "value");
  return ["Identifier", "Literal"].includes(value.type) && typeof word === "string" ? word : null;
};

/** A declaration, and those it's under, outermost first. */
export interface DeclaringCall {
  readonly on: "describe" | "test";
  readonly start: number;
  readonly end: number;
  readonly args: readonly AstNode[];
  readonly under: readonly DeclaringCall[];
}

const DECLARES = new Map<string | null, DeclaringCall["on"]>([
  ["describe", "describe"],
  ["suite", "describe"],
  ["it", "test"],
  ["test", "test"],
]);
/** These give what declares, and declare nothing themselves: `it.each(rows)` before its title. */
const GIVES = new Set<string | null>(["each", "for", "skipIf", "runIf", "extend"]);

/** Where a call goes on from, inwards: `it.skip`, of `it.skip.each`. */
const GOES_ON_FROM = ["callee", "object", "tag"];
/** The name a call starts from: `it`, of `it.skip.each(rows)("…", …)`. */
const startOf = (callee: AstNode): string | null => {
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
): { readonly calls: readonly DeclaringCall[] } | { readonly stoppedAt: number } => {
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
    if (on === undefined) {
      for (const part of Object.values(value)) visit(part, under);
      return;
    }
    const call = {
      on,
      start: value.start,
      end: value.end,
      args: nodesOf(value, "arguments"),
      under,
    };
    found.push(call);
    visit(partOf(value, "callee"), under);
    visit(call.args, [...under, call]);
  };
  visit(program, []);
  return { calls: found };
};
