import { type AwaitExpression, SyntaxKind, ts } from "ts-morph";
import { type CodeName, codeNameSchema, type CodemodsFile } from "#src/codemod.contract.ts";
import type { Code, Text } from "#src/sweeps/code.ts";

/**
 * The name a moved await's `const` takes (slice-064a, Design 8): what `codemods.json` says its function gives; else the key it was the value of; else what the call holds, its verb and
 * last preposition dropped, `createProfile()` a `profile`; else the name it reads. Never one that's taken, and then it has none: not `awaited…`, and not a number.
 */

/** A verb a function's name starts with, dropped from what its call holds. */
const LEADING_VERB = /^(?:create|make|generate|load|read|open|fetch|get|build|take)(?=[A-Z])/u;
/** The prepositions it ends with, dropped too. */
const PREPOSITIONS = /(?<=[a-z\d])(?:Of|For|From|In|By|With|At|To|On)+$/u;
/** A testing library's finder, whose call holds what it found. */
const FINDER = /^find(?:All)?By[A-Z]/u;

/** What a call holds where its function's name is a verb alone. */
const PARTICIPLES = new Map<Text, Text>([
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

/** `Profile` as `profile`, `URLText` as `urlText`. */
const lowerFirst = (word: Text): Text =>
  word.replace(/^[A-Z]+(?=[A-Z][a-z])|^[A-Z]+$|^[A-Z]/u, (head) => head.toLowerCase());

const heldBy = (called: CodeName): Text => {
  if (FINDER.test(called)) return "found";
  const held = lowerFirst(called.replace(PREPOSITIONS, "").replace(LEADING_VERB, ""));
  return PARTICIPLES.get(held) ?? held;
};

/** `name` as one the code could use; null where it's a word of the language's own, or no name. */
const usable = (name: Text | undefined): CodeName | null => {
  const read = codeNameSchema.safeParse(name);
  if (!read.success) return null;
  const scanner = ts.createScanner(ts.ScriptTarget.Latest, true);
  scanner.setText(read.data);
  const kind = scanner.scan();
  const isReserved =
    (kind >= SyntaxKind.FirstReservedWord && kind <= SyntaxKind.LastFutureReservedWord) ||
    /^(?:await|arguments|eval|undefined)$/u.test(read.data);
  return isReserved ? null : read.data;
};

/** What's called: `run` for `run()`, `a.run()` and `run(1)(2)`. */
const nameOf = (called: Code): CodeName | null => {
  const further = called.asKind(SyntaxKind.CallExpression)?.getExpression();
  if (further !== undefined) return nameOf(further);
  const name =
    called.asKind(SyntaxKind.PropertyAccessExpression)?.getName() ??
    called.asKind(SyntaxKind.Identifier)?.getText();
  return codeNameSchema.nullable().catch(null).parse(name);
};

/** What's awaited, out of its brackets. */
const operandOf = (code: Code): Code => {
  const inside = code.asKind(SyntaxKind.ParenthesizedExpression)?.getExpression();
  return inside === undefined ? code : operandOf(inside);
};

/** The function whose call is awaited; null where it's no call, or of nothing with a name. */
export const calledIn = (awaited: AwaitExpression): CodeName | null => {
  const operand = operandOf(awaited.getExpression());
  return operand.getKind() === SyntaxKind.CallExpression ? nameOf(operand) : null;
};

/** What's held by what's no call: the name it reads, or what a `new` makes. */
const heldByOther = (awaited: AwaitExpression): Text => {
  const operand = operandOf(awaited.getExpression());
  const made = operand.asKind(SyntaxKind.NewExpression)?.getExpression();
  return lowerFirst(nameOf(made ?? operand) ?? "");
};

/** The key `standing` is the whole value of. */
export const keyOf = (standing: Code): Text | undefined => {
  const property = standing.getParentIfKind(SyntaxKind.PropertyAssignment);
  return property?.getNameNode().asKind(SyntaxKind.Identifier)?.getText();
};

/** What it could be called, the best first. */
export const namesFor = (
  awaited: AwaitExpression,
  standing: Code,
  given: CodemodsFile["names"],
): readonly CodeName[] => {
  const called = calledIn(awaited);
  return [
    given.find((each) => each.called === called)?.gives,
    keyOf(standing),
    called === null ? heldByOther(awaited) : heldBy(called),
  ]
    .map((each) => usable(each))
    .filter((each) => each !== null);
};
