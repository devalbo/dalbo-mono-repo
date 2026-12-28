import { Node, SyntaxKind } from "ts-morph";
import type { AwaitExpression } from "ts-morph";

/**
 * The name a moved `await`'s `const` takes, for what it holds: the key it was the value of
 * (`hash: await chainLink(…)` holds `hash`), else what it calls, its verb and its last preposition
 * dropped (`await createProfile(…)` holds a `profile`, `await auditSourceOf(…)` an `auditSource`),
 * else the name it reads (`await ready` is `awaitedReady`). A name already in reach, declared in a
 * scope around it or used in its function (the lint's `no-shadow`, and a later `const` of the same
 * name), takes `awaited` before it, then a number after.
 */

/** A verb a function's name starts with, dropped from what its call holds. */
const LEADING_VERB = /^(?:create|make|generate|load|read|open|fetch|get|build|take)(?=[A-Z])/u;

/** A preposition a function's name ends with, dropped from what its call holds. */
const TRAILING_PREPOSITION = /(?<=[a-z\d])(?:Of|For|From|In|By|With|At|To|On)$/u;

/** What a call of a function named by a verb alone holds, by the verb. */
const PARTICIPLES: ReadonlyMap<string, string> = new Map<string, string>([
  ["create", "created"],
  ["make", "made"],
  ["generate", "generated"],
  ["load", "loaded"],
  ["open", "opened"],
  ["fetch", "fetched"],
  ["build", "built"],
  ["take", "taken"],
  ["seal", "sealed"],
  ["sign", "signed"],
  ["start", "started"],
  ["send", "sent"],
  ["join", "joined"],
  ["claim", "claimed"],
  ["publish", "published"],
  ["audit", "audited"],
  ["verify", "verified"],
  ["parse", "parsed"],
  ["run", "ran"],
  ["write", "written"],
  ["connect", "connected"],
  ["resolve", "resolved"],
  ["close", "closed"],
  ["stop", "stopped"],
  ["save", "saved"],
]);

/** A testing library's finder, whose call holds what it found. */
const FINDER = /^find(?:All)?By[A-Z]/u;

/** Words that can't name a `const`. */
const RESERVED: ReadonlySet<string> = new Set<string>([
  "break",
  "case",
  "catch",
  "class",
  "const",
  "continue",
  "debugger",
  "default",
  "delete",
  "do",
  "else",
  "enum",
  "export",
  "extends",
  "false",
  "finally",
  "for",
  "function",
  "if",
  "import",
  "in",
  "instanceof",
  "let",
  "new",
  "null",
  "return",
  "super",
  "switch",
  "this",
  "throw",
  "true",
  "try",
  "typeof",
  "undefined",
  "var",
  "void",
  "while",
  "with",
  "yield",
  "await",
  "arguments",
  "eval",
]);

/** `word` with its first letter, or its leading capitals' run, made lower case. */
const lowerFirst = (word: string): string =>
  word.replace(/^[A-Z]+(?=[A-Z][a-z])|^[A-Z]+$|^[A-Z]/u, (head) => head.toLowerCase());

/** `word` with its first letter made upper case. */
const upperFirst = (word: string): string => `${word.charAt(0).toUpperCase()}${word.slice(1)}`;

/** What a call of the function named `called` holds: its verb and trailing prepositions dropped. */
const heldBy = (called: string): string => {
  if (FINDER.test(called)) {
    return "found";
  }
  const withoutPrepositions = (name: string): string =>
    TRAILING_PREPOSITION.test(name)
      ? withoutPrepositions(name.replace(TRAILING_PREPOSITION, ""))
      : name;
  const held = lowerFirst(withoutPrepositions(called).replace(LEADING_VERB, ""));
  return PARTICIPLES.get(held) ?? held;
};

/** The name of the function `callee` calls: an identifier, a property's name, or a call's. */
const calledName = (callee: Node): string | undefined => {
  if (Node.isIdentifier(callee)) {
    return callee.getText();
  }
  if (Node.isPropertyAccessExpression(callee)) {
    return callee.getName();
  }
  return Node.isCallExpression(callee) ? calledName(callee.getExpression()) : undefined;
};

/** What `operand`, an `await`'s, holds, by what it is: a call, a name, a property, a `new`. */
const heldByOperand = (operand: Node): string => {
  if (Node.isParenthesizedExpression(operand)) {
    return heldByOperand(operand.getExpression());
  }
  if (Node.isCallExpression(operand)) {
    const called = calledName(operand.getExpression());
    return called === undefined ? "awaited" : heldBy(called);
  }
  if (Node.isIdentifier(operand)) {
    return lowerFirst(operand.getText());
  }
  if (Node.isPropertyAccessExpression(operand)) {
    return lowerFirst(operand.getName());
  }
  return Node.isNewExpression(operand) ? heldByOperand(operand.getExpression()) : "awaited";
};

/** The key `standing` is the value of, when it's a property's whole value. */
const keyOf = (standing: Node): string | undefined => {
  const parent = standing.getParentOrThrow();
  if (!Node.isPropertyAssignment(parent) || parent.getInitializer() !== standing) {
    return undefined;
  }
  const name = parent.getNameNode();
  return name.isKind(SyntaxKind.Identifier) ? name.getText() : undefined;
};

/** Whether `identifier` names a member, not a variable: a property's, a method's, an attribute's. */
const namesMember = (identifier: Node): boolean => {
  const parent = identifier.getParentOrThrow();
  if (Node.isPropertyAccessExpression(parent) || Node.isJsxAttribute(parent)) {
    return parent.getNameNode() === identifier;
  }
  if (Node.isQualifiedName(parent)) {
    return parent.getRight() === identifier;
  }
  return Node.isPropertyNamed(parent) && parent.getNameNode() === identifier;
};

/** The variables' names in `node`, at any depth: every identifier but a member's name. */
const variablesIn = (node: Node): readonly string[] =>
  node
    .getDescendantsOfKind(SyntaxKind.Identifier)
    .filter((identifier) => !namesMember(identifier))
    .map((identifier) => identifier.getText());

/** The names a declaration's name, or a pattern of them, binds. */
const boundBy = (name: Node): readonly string[] =>
  Node.isIdentifier(name)
    ? [name.getText()]
    : name
        .getDescendantsOfKind(SyntaxKind.BindingElement)
        .map((element) => element.getNameNode())
        .filter((each) => each.isKind(SyntaxKind.Identifier))
        .map((each) => each.getText());

/**
 * The names `statement` declares where it stands: its variables, a function's, a class's, an
 * import's.
 */
const declaredBy = (statement: Node): readonly string[] => {
  if (Node.isVariableStatement(statement)) {
    return statement.getDeclarations().flatMap((each) => boundBy(each.getNameNode()));
  }
  if (Node.isImportDeclaration(statement)) {
    const named = statement
      .getNamedImports()
      .map((each) => (each.getAliasNode() ?? each.getNameNode()).getText());
    const whole = [statement.getDefaultImport(), statement.getNamespaceImport()]
      .filter((each) => each !== undefined)
      .map((each) => each.getText());
    return [...whole, ...named];
  }
  const name = Node.hasName(statement) ? statement.getNameNode() : undefined;
  return name === undefined ? [] : boundBy(name);
};

/** The names a loop's own declaration, or a `catch`'s, binds, by their name nodes. */
const loopOrCatchBindings = (scope: Node): readonly Node[] => {
  if (Node.isCatchClause(scope)) {
    const declaration = scope.getVariableDeclaration();
    return declaration === undefined ? [] : [declaration.getNameNode()];
  }
  if (Node.isForStatement(scope) || Node.isForOfStatement(scope) || Node.isForInStatement(scope)) {
    const initializer = scope.getInitializer();
    return initializer?.isKind(SyntaxKind.VariableDeclarationList) === true
      ? initializer.getDeclarations().map((each) => each.getNameNode())
      : [];
  }
  return [];
};

/** The names declared directly in `scope`: its statements', its parameters', a loop's or a catch's. */
const declaredIn = (scope: Node): readonly string[] => {
  const statements = Node.isStatemented(scope) ? scope.getStatements() : [];
  const parameters = Node.isFunctionLikeDeclaration(scope)
    ? scope.getParameters().map((each) => each.getNameNode())
    : [];
  return [
    ...statements.flatMap((each) => declaredBy(each)),
    ...[...parameters, ...loopOrCatchBindings(scope)].flatMap((each) => boundBy(each)),
  ];
};

/**
 * The names a `const` moved out of `awaited` can't take: every variable named in its own function
 * (or its file, at the top), and every name declared in a scope around that function.
 */
const takenNear = (awaited: AwaitExpression): ReadonlySet<string> => {
  const own =
    awaited.getFirstAncestor((ancestor) => Node.isFunctionLikeDeclaration(ancestor)) ??
    awaited.getSourceFile();
  const around = own.getAncestors().flatMap((scope) => declaredIn(scope));
  return new Set([...variablesIn(own), ...around]);
};

/** Whether `name` can name a new `const` beside `taken`. */
const isFree = (name: string, taken: ReadonlySet<string>): boolean =>
  /^[A-Za-z_$][\w$]*$/u.test(name) && !RESERVED.has(name) && !taken.has(name);

/** The first free name of `held`, then `awaited` and `held`, then that numbered from 2. */
const freeName = (held: string, taken: ReadonlySet<string>): string => {
  const awaitedName = `awaited${upperFirst(held)}`;
  const numbered = (count: number): string => {
    const name = `${awaitedName}${String(count)}`;
    return isFree(name, taken) ? name : numbered(count + 1);
  };
  if (isFree(held, taken)) {
    return held;
  }
  return isFree(awaitedName, taken) ? awaitedName : numbered(2);
};

/** The name the `const` moved out of `awaited`, standing as `standing`, takes. */
const nameFor = (awaited: AwaitExpression, standing: Node): string =>
  freeName(keyOf(standing) ?? heldByOperand(awaited.getExpression()), takenNear(awaited));

export { keyOf, nameFor };
