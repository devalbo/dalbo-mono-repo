import { defaultBranded, freeTextSchema } from "@brute-force-games/brands";
import type { FreeText } from "@brute-force-games/brands";
import { Node, SyntaxKind } from "ts-morph";
import type {
  CallExpression,
  Expression,
  Identifier,
  ParameterDeclaration,
  Project,
  SourceFile,
} from "ts-morph";
import { z } from "zod";
import { callsOf, leftBecause, whereIs, filesUnder, argsOf } from "#src/codemods/kit.ts";
import type { Found, Left, Codemod, FileWrite } from "#src/codemods/kit.ts";

/**
 * required-parameter: drops each parameter's default under `--under`, a folder of the workspace,
 * test code included, and passes the old default at every call that left it out, so behaviour
 * stays as it was (slice-228, for slice-209's "no default values for parameters"). A call that
 * passes `undefined` where the default stood gets the default instead, since that call took it too.
 *
 * It changes a default only where it can say it's safe, and notes each one it leaves, with why:
 *
 * - the default is a literal (a number, a string, `true`, `null`, `undefined`, a list or object of
 *   literals), so its text means the same at every call; a default reading another parameter or a
 *   name in its own file doesn't;
 * - the function has a name the compiler finds its calls by (a function, or a `const` holding an
 *   arrow or a function), not a method, whose calls through an interface, a base class or an
 *   override TypeScript doesn't all find, and every use of that name is a call (or an import or
 *   export of it): a function passed as a value is called by code that never sees the default;
 * - no call spreads its arguments, so each call's count of them is known;
 * - each parameter between the call's last argument and this one is optional or has a default this
 *   codemod moves too, so the default lands in its own place.
 *
 * A default in a destructured parameter (`{ seat = null }`) is a field's, not a parameter's: left
 * as it is, without a note. Where a parameter had no type of its own, the type its default gave it
 * is written in, so it stays the same.
 */

/** A folder, by its path from the workspace's root, every file under which is changed. */
const folderSchema = defaultBranded(
  "CodemodFolder",
  z.string().min(1, "the folder whose files it changes"),
).schema();

const requiredParameterArgsSchema = z.strictObject({ under: folderSchema });

/** Syntax whose text means the same wherever it's written: a literal. */
const LITERALS: ReadonlySet<SyntaxKind> = new Set<SyntaxKind>([
  SyntaxKind.NumericLiteral,
  SyntaxKind.BigIntLiteral,
  SyntaxKind.StringLiteral,
  SyntaxKind.NoSubstitutionTemplateLiteral,
  SyntaxKind.TrueKeyword,
  SyntaxKind.FalseKeyword,
  SyntaxKind.NullKeyword,
]);

/** Whether `value`'s text means the same at every call: a literal, or a list or object of them. */
const isCopyable = (value: Node): boolean =>
  LITERALS.has(value.getKind()) ||
  (Node.isIdentifier(value) && value.getText() === "undefined") ||
  (Node.isPrefixUnaryExpression(value) && Node.isNumericLiteral(value.getOperand())) ||
  (Node.isArrayLiteralExpression(value) &&
    value.getElements().every((element) => isCopyable(element))) ||
  (Node.isObjectLiteralExpression(value) &&
    value
      .getProperties()
      .every(
        (property) =>
          property.isKind(SyntaxKind.PropertyAssignment) &&
          isCopyable(property.getInitializerOrThrow()),
      ));

/** The name node a function is called by: its own, or the `const` holding it, if either. */
const nameNodeOf = (parameter: ParameterDeclaration): Node | undefined => {
  const owner = parameter.getParent();
  if (owner.isKind(SyntaxKind.FunctionDeclaration) || owner.isKind(SyntaxKind.MethodDeclaration)) {
    return owner.getNameNode();
  }
  const holder = owner.getParent();
  return Node.isVariableDeclaration(holder) ? holder.getNameNode() : undefined;
};

/** The name a function's calls use, where it's a plain name; none for any other. */
const callNameOf = (parameter: ParameterDeclaration): Identifier | null => {
  const name = nameNodeOf(parameter);
  return Node.isIdentifier(name) ? name : null;
};

/** Where a parameter is, for a note: its file's path, line, function and name. */
const placeOf = (parameter: ParameterDeclaration, name: Identifier | null): string =>
  `${whereIs(parameter)} ${name === null ? "an unnamed function" : name.getText()}'s ${parameter.getName()}`;

/** A parameter's default to move, and every call to give it to. */
interface Move {
  readonly parameter: ParameterDeclaration;
  readonly index: number;
  readonly value: string;
  readonly calls: readonly CallExpression[];
}

/** Why `parameter`'s default can't be moved as it stands, or nothing when it can. */
const whyLeft = (parameter: ParameterDeclaration, value: Expression): FreeText | null => {
  if (!isCopyable(value)) {
    return freeTextSchema.parse(`its default, ${value.getText()}, isn't a literal`);
  }
  return parameter.getTypeNode() === undefined &&
    (Node.isArrayLiteralExpression(value) || Node.isObjectLiteralExpression(value))
    ? freeTextSchema.parse(
        "its type comes from its default, a list or object: give it a type first",
      )
    : null;
};

/**
 * Why a method's defaults stay: a call through an interface or a base class, or to a method that
 * overrides it, is found only as far as TypeScript's references reach (clanker-c7's review).
 */
const METHOD_LEFT =
  "a method: calls through an interface or a base class, and overriding methods, aren't all found";

/** What a function's parameters share while their defaults are sorted: its calls and its name. */
interface Owner {
  readonly passed: readonly ParameterDeclaration[];
  readonly name: Identifier | null;
  readonly calls: Found | Left;
  readonly note: (line: string) => void;
}

/** The defaults moved so far, and why the rest stay, once one before them has. */
interface Sorted {
  readonly moves: readonly Move[];
  readonly blocked: FreeText | null;
}

/** `sorted` with `parameter`'s default moved, or noted as left with why. */
const sortedWith = (sorted: Sorted, parameter: ParameterDeclaration, owner: Owner): Sorted => {
  const value = parameter.getInitializerOrThrow();
  const why = sorted.blocked ?? whyLeft(parameter, value);
  if (why === null && owner.calls.kind === "found") {
    const index = owner.passed.indexOf(parameter);
    const move = { parameter, index, value: value.getText(), calls: owner.calls.calls };
    return { moves: [...sorted.moves, move], blocked: null };
  }
  owner.note(`left ${placeOf(parameter, owner.name)}: ${String(why)}`);
  const stays = `an earlier parameter's default, ${parameter.getName()}'s, stays`;
  return { moves: sorted.moves, blocked: sorted.blocked ?? freeTextSchema.parse(stays) };
};

/**
 * Each of `parameters`, by index, whose default this codemod moves, the rest noted: a literal
 * default, its function's calls all found, and every default before it moved too, so a call that
 * leaves several out gets each in its place.
 */
const movesAmong = (
  parameters: readonly ParameterDeclaration[],
  note: (line: string) => void,
): readonly Move[] => {
  const passed = parameters.filter((parameter) => parameter.getName() !== "this");
  const defaulted = passed.filter(
    (parameter) =>
      parameter.hasInitializer() && parameter.getNameNode().isKind(SyntaxKind.Identifier),
  );
  const [first] = defaulted;
  if (first === undefined) {
    return [];
  }
  const name = callNameOf(first);
  const calls = first.getParent().isKind(SyntaxKind.MethodDeclaration)
    ? leftBecause(METHOD_LEFT)
    : callsOf(name);
  const owner: Owner = { passed, name, calls, note };
  const start: Sorted = { moves: [], blocked: calls.kind === "left" ? calls.why : null };
  return defaulted.reduce((sorted, parameter) => sortedWith(sorted, parameter, owner), start).moves;
};

/** Gives `call` the default `move` stands for, where it left it out or passed `undefined`. */
const giveDefault = (call: CallExpression, move: Move): void => {
  const given = call.getArguments();
  const at = given[move.index];
  if (at === undefined) {
    for (let index = given.length; index < move.index; index += 1) {
      call.addArgument("undefined");
    }
    call.addArgument(move.value);
  } else if (at.getText() === "undefined") {
    at.replaceWithText(move.value);
  }
};

/** Drops `move`'s default from its parameter, writing in the type the default gave it if none. */
const dropDefault = (move: Move): void => {
  const { parameter } = move;
  if (parameter.getTypeNode() === undefined) {
    parameter.setType(parameter.getType().getText(parameter));
  }
  parameter.removeInitializer();
};

/** Every function-like's parameter lists in `file`. */
const parameterListsIn = (file: SourceFile): readonly (readonly ParameterDeclaration[])[] =>
  [
    ...file.getDescendantsOfKind(SyntaxKind.FunctionDeclaration),
    ...file.getDescendantsOfKind(SyntaxKind.MethodDeclaration),
    ...file.getDescendantsOfKind(SyntaxKind.ArrowFunction),
    ...file.getDescendantsOfKind(SyntaxKind.FunctionExpression),
  ].map((owner) => owner.getParameters());

/** Moves every default it can under `--under` to its calls, noting each it leaves. */
const requiredParametersIn = (
  project: Project,
  argv: readonly string[],
  workingFolder: string,
  note: (line: string) => void,
): readonly FileWrite[] => {
  const { under } = argsOf(requiredParameterArgsSchema, argv);
  const moves = filesUnder(project, workingFolder, under).flatMap((file) =>
    parameterListsIn(file).flatMap((parameters) => movesAmong(parameters, note)),
  );
  for (const move of moves.toSorted((a, b) => a.index - b.index)) {
    for (const call of move.calls) {
      giveDefault(call, move);
    }
  }
  for (const move of moves) {
    dropDefault(move);
  }
  return [];
};

const requiredParameter: Codemod = {
  name: "required-parameter",
  summary:
    "drops each parameter's default under a folder, passing it at every call that left it out",
  run: requiredParametersIn,
};

export { requiredParameter };
