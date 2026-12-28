import { type CallExpression, type Identifier, Node, SyntaxKind } from "ts-morph";

/** What vitest's `expect` gives, told from anything else by that name (slice-064a, Designs 6 and 7). */

/** A node, asked what kind it is. */
export type Asked = Pick<Node, "asKind">;

/** Whether `expect` is vitest's: imported from it, or handed to a test; never a function of our own by that name. */
export const isVitests = (called: Asked): boolean => {
  const name = called.asKind(SyntaxKind.Identifier);
  const declared = name?.getText() === "expect" ? name.getSymbol()?.getDeclarations() : undefined;
  return (declared ?? []).some(
    (each) =>
      Node.isBindingElement(each) ||
      (Node.isImportSpecifier(each) &&
        each.getImportDeclaration().getModuleSpecifierValue() === "vitest"),
  );
};

/** A matcher called on what `expect` gives: `expect(…).not.toBe(…)`. */
export interface Matched {
  readonly matcher: Identifier;
  /** The whole of it, to the matcher's last bracket. */
  readonly whole: CallExpression;
  /** `expect(…)`, or `expect.soft(…)`. */
  readonly expected: CallExpression;
  /** The names between, as `not`. */
  readonly between: readonly Identifier[];
}

type Before = Pick<Matched, "expected" | "between">;

const expectedOf = (call: CallExpression): Before | null => {
  const called = call.getExpression();
  const base = called.asKind(SyntaxKind.PropertyAccessExpression)?.getExpression() ?? called;
  return isVitests(base) ? { expected: call, between: [] } : null;
};

/** What's before a matcher, back to `expect(…)`; null where it isn't an `expect`'s. */
const beforeMatcher = (before: Asked): Before | null => {
  const call = before.asKind(SyntaxKind.CallExpression);
  if (call !== undefined) return expectedOf(call);
  const access = before.asKind(SyntaxKind.PropertyAccessExpression);
  const name = access?.getNameNode().asKind(SyntaxKind.Identifier);
  const further = access === undefined ? null : beforeMatcher(access.getExpression());
  return further === null || name === undefined
    ? null
    : { ...further, between: [...further.between, name] };
};

/** `whole`, where it's a matcher's call on what `expect` gives. */
export const matchedIn = (whole: CallExpression): readonly Matched[] => {
  const called = whole.getExpressionIfKind(SyntaxKind.PropertyAccessExpression);
  const matcher = called?.getNameNode().asKind(SyntaxKind.Identifier);
  if (called === undefined || matcher === undefined) return [];
  const before = beforeMatcher(called.getExpression());
  return before === null ? [] : [{ ...before, matcher, whole }];
};
