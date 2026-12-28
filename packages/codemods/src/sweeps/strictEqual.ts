import { type CallExpression, type Identifier, Node, SyntaxKind } from "ts-morph";
import { codeLineSchema, type Left } from "#src/codemod.contract.ts";
import type { Sweep } from "./sweep.ts";

/**
 * strict-equal: `toEqual` becomes `toStrictEqual` on what vitest's `expect` gives, and nothing else (slice-064a, Design 7). One after `.not` is left: made
 * strict it's easier to pass, and no run would show it.
 */

/** A `toEqual` on what `expect` gives: its name, and whether it's after a `.not`. */
interface Found {
  readonly name: Identifier;
  readonly negated: boolean;
}

/** A node, asked what kind it is. */
type Asked = Pick<Node, "asKind">;

/** Whether `expect` is vitest's: imported from it, or handed to a test; never a function of our own by that name. */
const isVitests = (called: Asked): boolean => {
  const name = called.asKind(SyntaxKind.Identifier);
  const declared = name?.getText() === "expect" ? name.getSymbol()?.getDeclarations() : undefined;
  return (declared ?? []).some(
    (each) =>
      Node.isBindingElement(each) ||
      (Node.isImportSpecifier(each) &&
        each.getImportDeclaration().getModuleSpecifierValue() === "vitest"),
  );
};

/** The names between `expect(…)` and a matcher, or null where what's before it isn't an `expect`'s. */
const betweenExpectAnd = (before: Asked): readonly Identifier[] | null => {
  const called = before.asKind(SyntaxKind.CallExpression)?.getExpression();
  if (called !== undefined) {
    const base = called.asKind(SyntaxKind.PropertyAccessExpression)?.getExpression() ?? called;
    return isVitests(base) ? [] : null;
  }
  const access = before.asKind(SyntaxKind.PropertyAccessExpression);
  const name = access?.getNameNode().asKind(SyntaxKind.Identifier);
  const further = access === undefined ? null : betweenExpectAnd(access.getExpression());
  return further === null || name === undefined ? null : [...further, name];
};

const foundIn = (call: CallExpression): readonly Found[] => {
  const called = call.getExpressionIfKind(SyntaxKind.PropertyAccessExpression);
  const name = called?.getNameNode().asKind(SyntaxKind.Identifier);
  if (called === undefined || name?.getText() !== "toEqual") return [];
  const between = betweenExpectAnd(called.getExpression());
  return between === null
    ? []
    : [{ name, negated: between.some((each) => each.getText() === "not") }];
};

export const strictEqual: Sweep = ({ files, pathOf }) => {
  const found = files.flatMap((file) =>
    file.getDescendantsOfKind(SyntaxKind.CallExpression).flatMap((call) => foundIn(call)),
  );
  const left = found
    .filter(({ negated }) => negated)
    .map(({ name }): Left => ({
      file: pathOf(name.getSourceFile()),
      line: codeLineSchema.parse(name.getStartLineNumber()),
      left: { why: "negated" },
    }));
  const changing = found.filter(({ negated }) => !negated).map(({ name }) => name);
  const places = changing.map((name) => pathOf(name.getSourceFile()));
  for (const name of changing) name.replaceWithText("toStrictEqual");
  return { places, left, names: [], grown: [] };
};
