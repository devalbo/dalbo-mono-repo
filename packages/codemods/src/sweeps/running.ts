import { nonEmptyFreeText } from "dalbo-brands";
import { SyntaxKind } from "ts-morph";
import type { Left } from "#src/codemod.contract.ts";
import { type Code, isFunction } from "./code.ts";
import type { IsPure } from "./pure.ts";
import { isVitests } from "./vitestsExpect.ts";

/** What in a piece of code does something as it runs, or reads what may have changed: what mustn't be moved before, or worked out sooner (slice-064a, Design 6). */

type Order = Extract<Left["left"], { readonly why: "order" }>;
const beforeSchema = nonEmptyFreeText("what it would run before");

const DOES: ReadonlySet<SyntaxKind> = new Set<SyntaxKind>([
  SyntaxKind.AwaitExpression,
  SyntaxKind.NewExpression,
  SyntaxKind.TaggedTemplateExpression,
  SyntaxKind.DeleteExpression,
  SyntaxKind.YieldExpression,
  SyntaxKind.PostfixUnaryExpression,
]);

const STEPS: ReadonlySet<SyntaxKind> = new Set<SyntaxKind>([
  SyntaxKind.PlusPlusToken,
  SyntaxKind.MinusMinusToken,
]);

type Found = Pick<Code, "asKind" | "getKind">;

const isAssigning = (node: Found): boolean => {
  const sum = node.asKind(SyntaxKind.BinaryExpression)?.getOperatorToken().getKind();
  const step = node.asKind(SyntaxKind.PrefixUnaryExpression)?.getOperatorToken();
  return (
    (sum !== undefined && sum >= SyntaxKind.FirstAssignment && sum <= SyntaxKind.LastAssignment) ||
    (step !== undefined && STEPS.has(step))
  );
};

/** Whether running it does something: any call but a pure one, a `new`, an `await`, an assignment. */
const doesSomething = (node: Found, isPure: IsPure): boolean => {
  const call = node.asKind(SyntaxKind.CallExpression);
  return call === undefined ? DOES.has(node.getKind()) || isAssigning(node) : !isPure(call);
};

/** Whether it's only given a value: by an `=`, and not by a `+=`, which reads it first. */
const isGiven = (node: Pick<Code, "getParent">): boolean => {
  const sum = node.getParent()?.asKind(SyntaxKind.BinaryExpression);
  return sum?.getLeft() === node && sum.getOperatorToken().getKind() === SyntaxKind.EqualsToken;
};

/** Whether it's a name that's a `let` or a `var`, which may have been given something else by then; one only declared, as JavaScript's own `Error` is, isn't, nor is the name where it's declared. */
const isChangeable = (node: Found & Pick<Code, "getParent">): boolean =>
  (node.asKind(SyntaxKind.Identifier)?.getSymbol()?.getDeclarations() ?? []).some(
    (each) =>
      each !== node.getParent() &&
      !each.getSourceFile().isDeclarationFile() &&
      /^(?:let|var)\b/u.test(
        each.getFirstAncestorByKind(SyntaxKind.VariableDeclarationList)?.getText() ?? "",
      ),
  );

/** Whether it reads a field: `a.b` or `a[0]`, but not the name of what's called. */
const readsField = (node: Pick<Code, "getKind" | "getParent">): boolean => {
  const called = node.getParent()?.asKind(SyntaxKind.CallExpression)?.getExpression();
  return (
    called !== node &&
    (node.getKind() === SyntaxKind.PropertyAccessExpression ||
      node.getKind() === SyntaxKind.ElementAccessExpression)
  );
};

/** Whether it's a step on the way from `expect(…)` to its matcher, as `.not`: it reads nothing that changes. */
const isExpects = (node: Found): boolean => {
  const read = node.asKind(SyntaxKind.PropertyAccessExpression)?.getExpression();
  const call = read?.asKind(SyntaxKind.CallExpression)?.getExpression();
  if (read === undefined) return false;
  return isExpects(read) || (call !== undefined && isVitests(call));
};

/** Whether a piece of code has been moved from where it was. */
export type IsMoved = (code: Code) => boolean;

/** What in `within` runs as it's worked out: nothing of a function written there, nor of what `isMoved` says has gone. */
const runningIn = (within: Code, isMoved: IsMoved): readonly Code[] =>
  isFunction(within) || isMoved(within)
    ? []
    : [within, ...within.forEachChildAsArray().flatMap((each) => runningIn(each, isMoved))];

/** The first thing in `within` that couldn't be worked out sooner; none where it all could. `isMoved` is what's no longer there, and `null` where nothing is. */
export const wouldRunBefore = (
  within: Code,
  isPure: IsPure,
  isMoved: IsMoved | null,
): Order | undefined => {
  const first = runningIn(within, isMoved ?? (() => false)).find(
    (each) =>
      doesSomething(each, isPure) ||
      (!isGiven(each) && (isChangeable(each) || (readsField(each) && !isExpects(each)))),
  );
  return first === undefined
    ? undefined
    : { why: "order", before: beforeSchema.parse(first.getText().split("\n")[0]) };
};
