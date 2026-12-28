import { defaultBranded, freeTextSchema } from "@brute-force-games/brands";
import type { FreeText } from "@brute-force-games/brands";
import { Node, SyntaxKind, VariableDeclarationKind } from "ts-morph";
import type {
  AwaitExpression,
  Project,
  SourceFile,
  VariableDeclaration,
  VariableStatement,
} from "ts-morph";
import { z } from "zod";
import { filesUnder, argsOf } from "#src/codemods/kit.ts";
import type { Codemod, FileWrite } from "#src/codemods/kit.ts";
import { keyOf, nameFor } from "./awaitAlone/naming.ts";
import { placeOf } from "./awaitAlone/placing.ts";
import type { Place, PureCalls } from "./awaitAlone/placing.ts";
import { awaitsNotAlone, standingOf } from "./awaitAlone/standing.ts";

/**
 * await-alone: every `await` under `--under`, tests included, that doesn't stand alone moves into a
 * `const` of its own on the line before its statement, named for what it holds, and its place takes
 * the name (slice-214; code-style-rule-50, `flow/await-stands-alone`). In an arrow whose body is an
 * expression, the body becomes a block, the `const` first. One that can't move without changing
 * what runs first, or when, is left, and said, a line each, to do by hand.
 */

/** A folder, by its path from the folder the command was run from. */
const folderSchema = defaultBranded(
  "CodemodFolder",
  z.string().min(1, "the folder whose files it changes"),
).schema();

/** The names of calls that only work a value out, comma-separated, or `""` for none. */
const pureSchema = freeTextSchema.transform(
  (names) => new Set(names.split(",").filter((name) => name !== "")),
);

const awaitAloneArgsSchema = z.strictObject({ under: folderSchema, pure: pureSchema });

/** A place an `await` can move to. */
type MovablePlace = Exclude<Place, { readonly kind: "refused" }>;

/** `top`'s text with `target`, a node inside it, written as `name` instead. */
const textWith = (top: Node, target: Node, name: string): string => {
  const text = top.getText();
  const from = target.getStart() - top.getStart();
  const to = target.getEnd() - top.getStart();
  return `${text.slice(0, from)}${name}${text.slice(to)}`;
};

/**
 * Puts `declaration` before `written`, the statement at `place` as it was written again: a line
 * left between it and an import before it, as the lint wants.
 */
const declareBefore = (
  place: Extract<MovablePlace, { readonly kind: "statement" }>,
  written: Node,
  declaration: string,
): void => {
  const statements = place.holder.getStatementsWithComments();
  const index = statements.findIndex((each) => each.getStart() === written.getStart());
  const afterImport = statements[index - 1]?.isKind(SyntaxKind.ImportDeclaration) === true;
  place.holder.insertStatements(index, afterImport ? `\n${declaration}` : declaration);
};

/**
 * Moves `awaited` into a `const` at `place`, its place taking the `const`'s name: a property whose
 * key is the name written short (`{ hash }`). The statement or body is written again first, then
 * the `const` put before it, so nothing found before the change is used after it.
 */
const moveAwait = (awaited: AwaitExpression, standing: Node, place: MovablePlace): void => {
  const name = nameFor(awaited, standing);
  const declaration = `const ${name} = await ${awaited.getExpression().getText()};`;
  const target = keyOf(standing) === name ? standing.getParentOrThrow() : awaited;
  if (place.kind === "arrow") {
    const body = place.arrow.getBody();
    body.replaceWithText(`{\n${declaration}\nreturn ${textWith(body, target, name)};\n}`);
    return;
  }
  declareBefore(
    place,
    place.statement.replaceWithText(textWith(place.statement, target, name)),
    declaration,
  );
};

/** A `const` that takes a list apart only to name its items, written as one `const` for each. */
interface ListApart {
  readonly statement: VariableStatement;
  readonly consts: readonly string[];
}

/** `statement`'s one declaration, when it's a `const` with no type written; or nothing. */
const onlyConstOf = (statement: VariableStatement): VariableDeclaration | undefined => {
  const [declaration, ...others] = statement.getDeclarations();
  return others.length === 0 &&
    statement.getDeclarationKind() === VariableDeclarationKind.Const &&
    declaration?.getTypeNode() === undefined
    ? declaration
    : undefined;
};

/**
 * `statement` as a list taken apart only to name its items (`const [a, b] = [await x(), y]`), with
 * one `const` for each, so each `await` stands alone with the name it was given: or nothing, when
 * it isn't one (a type written, a rest, a default, a hole, a spread), or holds no `await`.
 */
const listApartOf = (statement: VariableStatement): ListApart | undefined => {
  const declaration = onlyConstOf(statement);
  const pattern = declaration?.getNameNode();
  const list = declaration?.getInitializer();
  if (
    pattern?.isKind(SyntaxKind.ArrayBindingPattern) !== true ||
    !Node.isArrayLiteralExpression(list) ||
    list.getDescendantsOfKind(SyntaxKind.AwaitExpression).length === 0
  ) {
    return undefined;
  }
  const names = pattern
    .getElements()
    .filter((each) => each.isKind(SyntaxKind.BindingElement))
    .filter((each) => each.getDotDotDotToken() === undefined && each.getInitializer() === undefined)
    .map((each) => each.getNameNode())
    .filter((each) => each.isKind(SyntaxKind.Identifier))
    .map((each) => each.getText());
  const items = list
    .getElements()
    .filter((each) => !Node.isSpreadElement(each) && !Node.isOmittedExpression(each))
    .map((each) => each.getText());
  const whole =
    names.length === pattern.getElements().length &&
    items.length === list.getElements().length &&
    names.length === items.length;
  return whole
    ? {
        statement,
        consts: names.map((name, index) => `const ${name} = ${String(items[index])};`),
      }
    : undefined;
};

/** The first `const` in `file` taking a list apart only to name its items, if any. */
const listApartIn = (file: SourceFile): ListApart | undefined =>
  file
    .getDescendantsOfKind(SyntaxKind.VariableStatement)
    .filter((statement) => Node.isStatemented(statement.getParentOrThrow()))
    .map((statement) => listApartOf(statement))
    .find((each) => each !== undefined);

/** Why each `await` left in `file` was left, by the `await`. */
type Refusals = ReadonlyMap<AwaitExpression, FreeText>;

/** Takes the first list in `file` apart only to name its items: whether there was one. */
const splitOneIn = (file: SourceFile): boolean => {
  const list = listApartIn(file);
  list?.statement.replaceWithText(list.consts.join("\n"));
  return list !== undefined;
};

/** Moves `awaited` if it can: what's left refused, `awaited` added if it was. */
const movedOrRefused = (awaited: AwaitExpression, pure: PureCalls, refused: Refusals): Refusals => {
  const standing = standingOf(awaited);
  const place = placeOf(standing, pure);
  if (place.kind === "refused") {
    return new Map([...refused, [awaited, place.why]]);
  }
  moveAwait(awaited, standing, place);
  return refused;
};

/**
 * Moves the first `await` in `file` that doesn't stand alone, not one of `refused`: what it left,
 * the `await` added if it was refused; or nothing, when there's nothing more to do.
 */
const stepIn = (file: SourceFile, pure: PureCalls, refused: Refusals): Refusals | undefined => {
  if (splitOneIn(file)) {
    return refused;
  }
  const awaited = awaitsNotAlone(file).find((each) => !refused.has(each));
  if (awaited === undefined) {
    return undefined;
  }
  return movedOrRefused(awaited, pure, refused);
};

/** Moves every `await` in `file` it can, the first written first, and gives back those it left. */
const sweepFile = (file: SourceFile, pure: PureCalls, refused: Refusals): Refusals => {
  const next = stepIn(file, pure, refused);
  return next === undefined ? refused : sweepFile(file, pure, next);
};

/** A line for an `await` left, by its file and line. */
const leftLine = (awaited: AwaitExpression, why: FreeText): string =>
  `${awaited.getSourceFile().getFilePath()}:${String(awaited.getStartLineNumber())}: left, ${why}: ${awaited.getText().replace(/\n[\s\S]*/u, "")}`;

/** Moves every `await` under `--under` that doesn't stand alone, saying each one it left. */
const awaitsAlone = (
  project: Project,
  argv: readonly string[],
  workingFolder: string,
  note: (line: string) => void,
): readonly FileWrite[] => {
  const { under, pure } = argsOf(awaitAloneArgsSchema, argv);
  for (const file of filesUnder(project, workingFolder, under)) {
    for (const [awaited, why] of sweepFile(file, pure, new Map())) {
      if (!awaited.wasForgotten()) {
        note(leftLine(awaited, why));
      }
    }
  }
  return [];
};

const awaitAlone: Codemod = {
  name: "await-alone",
  summary:
    "moves every await that doesn't stand alone into a const before its statement, named for what it holds",
  run: awaitsAlone,
};

export { awaitAlone };
