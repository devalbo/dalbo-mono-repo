/** From bfg-mono-repo's tooling/scripts/src/lint/commentsPlugin.ts at 7ce6e0de0. */
import { definePlugin, defineRule } from "@oxlint/plugins";
import type { ESTree } from "@oxlint/plugins";

/**
 * Comments a type could carry instead (slice-139; the user, 2026-11-07: "if there are comments that
 * could be made unnecessary by changing the function it's documenting (either its signature, return
 * type/value, or logic), the code should be changed, not extra commentary added"). Two narrow
 * checks, the ones a rule can see; the rest is review's:
 *
 * - `time-as-plain-number`: a value named for milliseconds (`ms`, `…Ms`, `…_MS`) or microseconds
 *   (`us`, `…Us`, `…_US`, `…Micros`) typed as a plain `number`, or a constant so named holding a
 *   bare number: it's foundation's `Milliseconds`, `EpochMs` or `Microseconds` (the user,
 *   2026-11-08, for a time finer than a millisecond), so the unit is in the type, not the name and
 *   a comment.
 * - `nullable-said-in-docblock`: a docblock saying what `undefined` or `null` means ("… undefined
 *   when …") on a declaration whose type holds `undefined` or `null`: the type says it instead, as
 *   a closed result whose cases are named.
 *
 * And one about where a comment sits:
 *
 * - `no-docblock-between-imports`: a `/** … *\/` between two imports. oxfmt's `sortImports` moves a
 *   comment with the import right below it, so a file's opening docblock written straight above its
 *   first import is carried down among the others when that import sorts later (compositeId.ts's,
 *   2026-11-16). The docblock goes above every import, a blank line after it, which the sort leaves
 *   in place.
 */

const TIME_MESSAGE =
  "A time as a plain number: type it Milliseconds, EpochMs or Microseconds (foundation's branded-types).";

const NULLABLE_MESSAGE =
  "A docblock saying what undefined or null means: say it in the type, as a closed result.";

const BETWEEN_IMPORTS_MESSAGE =
  "A docblock between imports: move it above every import, with a blank line after it, so oxfmt's import sort leaves it there.";

/**
 * A name for milliseconds or microseconds: `ms` or `us`, or ending `Ms`, `_MS`, `Us`, `_US` or
 * `Micros`.
 */
const TIME_NAME = /(?:^ms|Ms|_MS|^us|Us|_US|Micros)$/u;

/** A docblock explaining an empty value: undefined or null, then when it is. */
const EMPTY_THEN_WHEN = /\b(?:undefined|null)\b[\s\S]*?\b(?:when|if|until|unless)\b/iu;
/** The same, said the other way round: when, then undefined or null. */
const WHEN_THEN_EMPTY = /\b(?:when|if|until|unless)\b[\s\S]*?\b(?:undefined|null)\b/iu;

/** Whether `text` says what an empty value means, either way round. */
const saysNullable = (text: string): boolean =>
  EMPTY_THEN_WHEN.test(text) || WHEN_THEN_EMPTY.test(text);

/** Whether `annotation` is a plain `number`. */
const isPlainNumber = (annotation: ESTree.TSTypeAnnotation | null | undefined): boolean =>
  annotation?.typeAnnotation.type === "TSNumberKeyword";

/** Whether `init` is a bare number: a literal, or a negated one. */
const isBareNumber = (init: ESTree.Expression | null): boolean =>
  (init?.type === "Literal" && typeof init.value === "number") ||
  (init?.type === "UnaryExpression" &&
    init.argument.type === "Literal" &&
    typeof init.argument.value === "number");

/**
 * The name a property's or variable's key gives: a plain name or a quoted one; "" for a computed
 * key.
 */
const nameOf = (key: ESTree.Node): string => {
  if (key.type === "Identifier") {
    return key.name;
  }
  return key.type === "Literal" && typeof key.value === "string" ? key.value : "";
};

const timeAsPlainNumber = defineRule({
  create: (context) => ({
    Identifier: (node) => {
      if (TIME_NAME.test(node.name) && isPlainNumber(node.typeAnnotation)) {
        context.report({ node, message: TIME_MESSAGE });
      }
    },
    VariableDeclarator: (node) => {
      const unannotated = node.id.type === "Identifier" && node.id.typeAnnotation === null;
      if (unannotated && TIME_NAME.test(nameOf(node.id)) && isBareNumber(node.init)) {
        context.report({ node, message: TIME_MESSAGE });
      }
    },
    TSPropertySignature: (node) => {
      if (TIME_NAME.test(nameOf(node.key)) && isPlainNumber(node.typeAnnotation)) {
        context.report({ node, message: TIME_MESSAGE });
      }
    },
    PropertyDefinition: (node) => {
      if (TIME_NAME.test(nameOf(node.key)) && isPlainNumber(node.typeAnnotation)) {
        context.report({ node, message: TIME_MESSAGE });
      }
    },
  }),
});

/** Whether `type` is, or is a union holding, `undefined` or `null`. */
const holdsEmpty = (type: ESTree.TSType | null | undefined): boolean => {
  if (type === null || type === undefined) {
    return false;
  }
  if (type.type === "TSUnionType") {
    return type.types.some((member) => holdsEmpty(member));
  }
  return type.type === "TSUndefinedKeyword" || type.type === "TSNullKeyword";
};

/** The type a function's return annotation names, if it has one. */
const returnOf = (node: ESTree.Node): ESTree.TSType | null =>
  "returnType" in node && node.returnType !== null ? node.returnType.typeAnnotation : null;

/** The type a declarator declares: its own annotation, else its function's return. */
const declaredBy = (declarator: ESTree.VariableDeclarator): ESTree.TSType | null | undefined => {
  const own =
    declarator.id.type === "Identifier" ? declarator.id.typeAnnotation?.typeAnnotation : undefined;
  if (own !== undefined) {
    return own;
  }
  return declarator.init === null ? null : returnOf(declarator.init);
};

/** The node a declaration's docblock sits before: its `export`, when it's exported. */
const documented = (node: ESTree.Node): ESTree.Node =>
  node.parent?.type === "ExportNamedDeclaration" ? node.parent : node;

const nullableSaidInDocblock = defineRule({
  create: (context) => {
    /** The docblock (`/** … *\/`) right before `node`'s declaration, as text; "" with none. */
    const docblockOf = (node: ESTree.Node): string => {
      const last = context.sourceCode.getCommentsBefore(documented(node)).at(-1);
      return last?.type === "Block" && last.value.startsWith("*") ? last.value : "";
    };
    /** Reports `node` if its docblock says what an empty value means and `type` holds one. */
    const check = (node: ESTree.Node, type: ESTree.TSType | null | undefined): void => {
      if (holdsEmpty(type) && saysNullable(docblockOf(node))) {
        context.report({ node, message: NULLABLE_MESSAGE });
      }
    };
    return {
      FunctionDeclaration: (node) => {
        check(node, returnOf(node));
      },
      VariableDeclaration: (node) => {
        for (const declarator of node.declarations) {
          check(node, declaredBy(declarator));
        }
      },
      TSPropertySignature: (node) => {
        check(node, node.typeAnnotation?.typeAnnotation);
      },
      PropertyDefinition: (node) => {
        check(node, node.typeAnnotation?.typeAnnotation);
      },
    };
  },
});

/** The imports in `body` that come straight after another import. */
const importsAfterAnImport = (body: readonly ESTree.Node[]): readonly ESTree.Node[] =>
  body.filter(
    (statement, at) =>
      statement.type === "ImportDeclaration" && body[at - 1]?.type === "ImportDeclaration",
  );

const noDocblockBetweenImports = defineRule({
  create: (context) => ({
    Program: (program) => {
      const docblocks = importsAfterAnImport(program.body)
        .flatMap((statement) => context.sourceCode.getCommentsBefore(statement))
        .filter((comment) => comment.type === "Block" && comment.value.startsWith("*"));
      for (const docblock of docblocks) {
        context.report({ node: docblock, message: BETWEEN_IMPORTS_MESSAGE });
      }
    },
  }),
});

const commentsPlugin = definePlugin({
  meta: { name: "comments" },
  rules: {
    "time-as-plain-number": timeAsPlainNumber,
    "nullable-said-in-docblock": nullableSaidInDocblock,
    "no-docblock-between-imports": noDocblockBetweenImports,
  },
});

export { timeAsPlainNumber, nullableSaidInDocblock, noDocblockBetweenImports };
export default commentsPlugin;
