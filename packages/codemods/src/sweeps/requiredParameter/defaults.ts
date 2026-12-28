import { type ParameterDeclaration, type SourceFile, SyntaxKind } from "ts-morph";
import type { Code, Text } from "#src/sweeps/code.ts";
import type { Sweeping } from "#src/sweeps/sweep.ts";
import { type CalledBy, type Calls, callsOf } from "./calls.ts";

/** The functions with a default, and what each default is (slice-064a, Design 9). */

/** What's the same wherever it's written. */
const LITERALS: ReadonlySet<SyntaxKind> = new Set<SyntaxKind>([
  SyntaxKind.NumericLiteral,
  SyntaxKind.BigIntLiteral,
  SyntaxKind.StringLiteral,
  SyntaxKind.NoSubstitutionTemplateLiteral,
  SyntaxKind.TrueKeyword,
  SyntaxKind.FalseKeyword,
  SyntaxKind.NullKeyword,
]);

export const isUndefined = (value: Code): boolean =>
  value.asKind(SyntaxKind.Identifier)?.getText() === "undefined";

/** What a list or an object has in it; null for one that takes a name in it as it is, and for what's neither. */
const partsOf = (value: Code): readonly Code[] | null => {
  const items = value.asKind(SyntaxKind.ArrayLiteralExpression)?.getElements();
  const fields = value.asKind(SyntaxKind.ObjectLiteralExpression)?.getProperties() ?? [];
  const given = fields.flatMap(
    (each) => each.asKind(SyntaxKind.PropertyAssignment)?.getInitializer() ?? [],
  );
  const isObject = value.getKind() === SyntaxKind.ObjectLiteralExpression;
  return items ?? (isObject && given.length === fields.length ? given : null);
};

/** Whether its text means the same at every call: a literal, or a list or an object of them. */
const isCopyable = (value: Code): boolean => {
  const signed = value.asKind(SyntaxKind.PrefixUnaryExpression)?.getOperand();
  const isLiteral = LITERALS.has(value.getKind()) || isUndefined(value);
  return (
    isLiteral ||
    signed?.getKind() === SyntaxKind.NumericLiteral ||
    partsOf(value)?.every((each) => isCopyable(each)) === true
  );
};

/** What gives a parameter with no type of its own a type that isn't what was meant. */
const UNTYPED: ReadonlySet<SyntaxKind> = new Set<SyntaxKind>([
  SyntaxKind.ArrayLiteralExpression,
  SyntaxKind.ObjectLiteralExpression,
  SyntaxKind.NullKeyword,
  SyntaxKind.Identifier,
]);

/** A parameter's default. */
export interface Default {
  readonly parameter: ParameterDeclaration;
  /** Which argument it is, from 0. */
  readonly index: ReturnType<Code["getStart"]>;
  readonly value: Code;
  /** In words, why it can't be copied; null where it can. */
  readonly why: Text | null;
}

/** A function with a default, its calls, and what it's called, for a person. */
export interface Defaulted {
  readonly named: Text;
  readonly calls: Calls;
  readonly defaults: readonly Default[];
}

const defaultOf = (
  parameter: ParameterDeclaration,
  index: Default["index"],
): readonly Default[] => {
  const value = parameter.getInitializer();
  if (value === undefined || parameter.getNameNode().getKind() !== SyntaxKind.Identifier) return [];
  const isTyped = parameter.getTypeNode() !== undefined;
  const why = isCopyable(value) ? null : `its default, ${value.getText()}, isn't a literal`;
  const untyped = "its type comes from its default: give it a type first";
  return [
    {
      parameter,
      index,
      value,
      why: why ?? (!isTyped && UNTYPED.has(value.getKind()) ? untyped : null),
    },
  ];
};

/** Every function that can have a default. */
const functionsIn = (file: SourceFile) => [
  ...file.getDescendantsOfKind(SyntaxKind.FunctionDeclaration),
  ...file.getDescendantsOfKind(SyntaxKind.FunctionExpression),
  ...file.getDescendantsOfKind(SyntaxKind.ArrowFunction),
  ...file.getDescendantsOfKind(SyntaxKind.MethodDeclaration),
  ...file.getDescendantsOfKind(SyntaxKind.Constructor),
];

/** Those whose calls TypeScript doesn't all find from the name. */
const UNSEEN = new Map<SyntaxKind, Default["why"]>([
  [
    SyntaxKind.MethodDeclaration,
    "a method: its calls through an interface or a base class aren't all found",
  ],
  [SyntaxKind.Constructor, "a constructor: its calls aren't looked for"],
]);

const nameOf = (owner: Code): CalledBy | undefined => {
  const own = owner.asKind(SyntaxKind.FunctionDeclaration)?.getNameNode();
  const held = owner.getParentIfKind(SyntaxKind.VariableDeclaration)?.getNameNode();
  return own ?? held?.asKind(SyntaxKind.Identifier);
};

const callsBy = (owner: Code, pathOf: Sweeping["pathOf"]): Calls => {
  const unseen = UNSEEN.get(owner.getKind());
  if (typeof unseen === "string") return { kind: "unseen", why: unseen };
  const name = nameOf(owner);
  return name === undefined
    ? { kind: "unseen", why: "it has no name its calls are found by" }
    : callsOf(name, pathOf);
};

export const defaultedIn = (file: SourceFile, pathOf: Sweeping["pathOf"]): readonly Defaulted[] =>
  functionsIn(file)
    .map((owner) => ({
      owner,
      defaults: owner
        .getParameters()
        .filter((each) => each.getName() !== "this")
        .flatMap((each, at) => defaultOf(each, at)),
    }))
    .filter(({ defaults }) => defaults.length > 0)
    .map(({ owner, defaults }) => ({
      named: nameOf(owner)?.getText() ?? "a function with no name",
      calls: callsBy(owner, pathOf),
      defaults,
    }));
