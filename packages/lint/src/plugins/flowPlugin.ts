/** From bfg-mono-repo's tooling/scripts/src/lint/flowPlugin.ts at 7ce6e0de0. */
import { counted } from "@brute-force-games/brands";
import { definePlugin, defineRule } from "@oxlint/plugins";
import type { ESTree } from "@oxlint/plugins";
import { z } from "zod";

/**
 * An `await` is never mixed with a choice (the user, 2026-11-07, slice-138: "can we avoid mixing
 * awaits and conditionals somehow? that is definitely a code/style smell!!!!"). Refused: an `await`
 * anywhere in a `?:`, on either side of `&&`, `||` or `??`, or anywhere in an `if`, `while`, `do …
 * while`, `for` or `switch` condition, nested calls and optional chains included; the walk up from
 * the `await` stops at its function. And a choice directly inside an `await`, a `?:`, `&&`, `||` or
 * `??` it awaits (oxlint's tree keeps no parentheses; the user, 2026-11-07: "yes", to "Should the
 * rule ban a conditional inside an `await` too?"). `for await (…)` isn't a condition and passes.
 * The fix: await first, on a line of its own, then branch on the value; a choice between work
 * becomes a small non-async function returning the promise or the value, awaited once. An `await`
 * in a `?:` before an `if` had V8 count a branch negative under load: host's coverage failure that
 * started this.
 */

const MESSAGE =
  "An await mixed with a choice: await first, on a line of its own, then branch on the value.";

/** Expressions any part of which is a choice. */
const CHOOSING: ReadonlySet<string> = new Set<string>([
  "ConditionalExpression",
  "LogicalExpression",
]);

/** Statements whose `test` is a condition. */
const TESTING: ReadonlySet<string> = new Set<string>([
  "IfStatement",
  "WhileStatement",
  "DoWhileStatement",
  "ForStatement",
]);

/** Where an `await` belongs to the function holding it, and the walk up ends. */
const FUNCTIONS: ReadonlySet<string> = new Set<string>([
  "FunctionDeclaration",
  "FunctionExpression",
  "ArrowFunctionExpression",
]);

/** Whether `child`, as `parent`'s part, is a choice or decides one. */
const decides = (parent: ESTree.Node, child: ESTree.Node): boolean =>
  CHOOSING.has(parent.type) ||
  (TESTING.has(parent.type) && "test" in parent && parent.test === child) ||
  (parent.type === "SwitchStatement" && parent.discriminant === child);

/** Whether `child` is inside a choice between it and its function, walking up from `parent`. */
const inChoice = (child: ESTree.Node, parent: ESTree.Node | null): boolean =>
  parent !== null &&
  !FUNCTIONS.has(parent.type) &&
  (decides(parent, child) || inChoice(parent, parent.parent));

const noAwaitInCondition = defineRule({
  create: (context) => ({
    AwaitExpression: (node) => {
      if (CHOOSING.has(node.argument.type) || inChoice(node, node.parent)) {
        context.report({ node, message: MESSAGE });
      }
    },
  }),
});

/**
 * Calls nest at most three deep (code-style-rule-55; the user, 2026-11-19: "have the linter fail
 * anything more than 3 deep"; roadmap slice-230): a call in a call's arguments, and so on, three
 * levels at most, `f(g(h(x)))`; a fourth is refused where it starts. Nested calls read inside out,
 * the first to run written last, and the steps between have no names. The levels are counted
 * through anything in an argument (an object, a list, an operator, an `await`) up to the function
 * or JSX element holding the call, so a callback's body and an element's attribute start again. A
 * call doesn't add a level when it's a Zod schema builder (`z.array(z.object(…))`, nested by
 * design), a test's `expect(…)` and its matcher, a call of literals alone (`seatNumberFrom(1)`), or
 * a conversion (`String(n)`); the calls inside its arguments still count. The fix: pull a step out
 * into a `const` named for what it holds, in the order the steps run. `deepest` sets the level
 * refused instead of the fourth, which the smell's count uses to find the three-deep calls
 * (bin/callsNest.ts).
 */

const NESTED_MESSAGE =
  "Calls nested four deep: pull a step out into a const named for what it holds (code-style-rule-55).";

/** The level refused unless the rule's options say otherwise. */
const REFUSED_LEVEL = 4;

/** Calls that convert a value, which add no level. */
const CONVERSIONS: ReadonlySet<string> = new Set<string>(["String", "Number", "Boolean", "BigInt"]);

/** Names whose calls add no level: Zod's builder, and a test's `expect`. */
const LEVEL_FREE_ROOTS: ReadonlySet<string> = new Set<string>(["z", "expect"]);

/** A call or a `new`. */
type Called = ESTree.CallExpression | ESTree.NewExpression;

/** Whether `node` is a call or a `new`. */
const isCalled = (node: ESTree.Node): node is Called =>
  node.type === "CallExpression" || node.type === "NewExpression";

/** The name a callee chain starts from (`z` in `z.string().min(1)`), if it starts from a name. */
const rootNameOf = (node: ESTree.Node): string | undefined => {
  if (node.type === "Identifier") {
    return node.name;
  }
  if (node.type === "MemberExpression") {
    return rootNameOf(node.object);
  }
  if (isCalled(node)) {
    return rootNameOf(node.callee);
  }
  return node.type === "ChainExpression" ? rootNameOf(node.expression) : undefined;
};

/** Whether `node` is a literal: a number, text, flag, `null`, a negative number, plain backticks. */
const isLiteral = (node: ESTree.Node): boolean =>
  node.type === "Literal" ||
  (node.type === "TemplateLiteral" && node.expressions.length === 0) ||
  (node.type === "UnaryExpression" && node.operator === "-" && node.argument.type === "Literal");

/** Whether `call` adds a level: anything but a builder, an `expect`, literals alone or a conversion. */
const addsLevel = (call: Called): boolean => {
  const root = rootNameOf(call.callee);
  if (root !== undefined && LEVEL_FREE_ROOTS.has(root)) {
    return false;
  }
  if (call.callee.type === "Identifier" && CONVERSIONS.has(call.callee.name)) {
    return false;
  }
  return !(call.arguments.length > 0 && call.arguments.every((argument) => isLiteral(argument)));
};

/** Whether `child` is one of `call`'s arguments, not its callee. */
const isArgumentOf = (call: Called, child: ESTree.Node): boolean =>
  call.arguments.some((argument) => argument === child);

/**
 * Where the count of levels starts again: a function's body, and a JSX element, which reads as
 * markup, its attributes each their own.
 */
const LEVEL_BOUNDS: ReadonlySet<string> = new Set<string>([
  ...FUNCTIONS,
  "JSXElement",
  "JSXFragment",
]);

/** How many calls adding a level hold `child` in their arguments, up to its function or element. */
const levelsAbove = (child: ESTree.Node, parent: ESTree.Node | null): number => {
  if (parent === null || LEVEL_BOUNDS.has(parent.type)) {
    return 0;
  }
  const here = isCalled(parent) && addsLevel(parent) && isArgumentOf(parent, child) ? 1 : 0;
  return here + levelsAbove(parent, parent.parent);
};

/** The level of `call`, itself adding one: 1 for a call in no other's arguments. */
const levelOf = (call: Called): number => 1 + levelsAbove(call, call.parent);

/** The rule's options: the level refused, the fourth unless set. */
const nestOptionsSchema = z.tuple([
  z.strictObject({ deepest: counted("the level of call refused", z.int().min(2)) }).optional(),
]);

const callsNestThreeDeep = defineRule({
  meta: {
    schema: [
      {
        type: "object",
        properties: { deepest: { type: "integer", minimum: 2 } },
        additionalProperties: false,
      },
    ],
  },
  create: (context) => {
    const [options] = nestOptionsSchema.parse(context.options);
    const refused = options?.deepest ?? REFUSED_LEVEL;
    const check = (call: Called): void => {
      if (addsLevel(call) && levelOf(call) === refused) {
        context.report({ node: call, message: NESTED_MESSAGE });
      }
    };
    return { CallExpression: check, NewExpression: check };
  },
});

/**
 * An `await` stands alone (code-style-rule-50; the user, 2026-11-16: "Objects, arrays, args", for
 * what it refuses; slice-214): a `const`'s whole value, a statement of its own, or what a function
 * returns (a `return`, or an arrow's body), looked through parentheses, which oxlint's tree keeps
 * none of, and `as`. Anywhere else, in an object, a list, a call's arguments, a template or an
 * operator's side, it's refused: await first, into a `const` named for what it holds, then build
 * with it, so each step that waits is a line of its own, in the order it runs.
 */

const ALONE_MESSAGE =
  "An await inside an expression: await first, into a const named for what it holds, then use it (code-style-rule-50).";

/** The node `node` stands as, `as` looked through: what its parent holds in its place. */
const standingOf = (node: ESTree.Node): ESTree.Node =>
  node.parent?.type === "TSAsExpression" ? standingOf(node.parent) : node;

/** Whether `node` declares `const`s. */
const isConstDeclaration = (node: ESTree.Node): boolean =>
  node.type === "VariableDeclaration" && node.kind === "const";

/** Whether `node`, as its parent holds it, is a `const`'s whole value, a statement or a return. */
const standsAlone = (node: ESTree.Node): boolean => {
  const { parent } = node;
  if (parent?.type === "VariableDeclarator") {
    return parent.init === node && isConstDeclaration(parent.parent);
  }
  if (parent?.type === "ArrowFunctionExpression") {
    return parent.body === node;
  }
  return parent?.type === "ExpressionStatement" || parent?.type === "ReturnStatement";
};

const awaitStandsAlone = defineRule({
  create: (context) => ({
    AwaitExpression: (node) => {
      if (!standsAlone(standingOf(node))) {
        context.report({ node, message: ALONE_MESSAGE });
      }
    },
  }),
});

const flowPlugin = definePlugin({
  meta: { name: "flow" },
  rules: {
    "await-stands-alone": awaitStandsAlone,
    "no-await-in-condition": noAwaitInCondition,
    "calls-nest-three-deep": callsNestThreeDeep,
  },
});

export { awaitStandsAlone, callsNestThreeDeep, noAwaitInCondition };
export default flowPlugin;
