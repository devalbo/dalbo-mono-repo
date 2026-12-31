/** From bfg-mono-repo's tooling/scripts/src/lint/unwritablePlugin.ts at 7ce6e0de0. */
import { definePlugin, defineRule } from "@oxlint/plugins";
import type { Context, ESTree, Rule } from "@oxlint/plugins";
import { defaultBranded } from "dalbo-brands";
import { z } from "zod";
import { FUNCTIONS } from "./syntax.ts";
import type { Name, SourceText } from "./syntax.ts";

/**
 * A refusal is returned, never thrown (devalbo, 2026-12-22: "Refusals never throw"; principle 4). bfg refuses every throw
 * in its games. Here one passes, with its why in the comment above it: `// can't happen: <why>`, over `throw new Error(…)`,
 * a broken invariant.
 *
 * The world outside failing is given back too, or refused by the schema that reads what came of it. One thrown under
 * `// fails loudly: <why>`, over the same or over a class on `loud`, is left by `no-throw` to `throw-fails-loudly`, which
 * refuses each: it's held at none (slice-057o).
 *
 * What a `catch` caught passes too, thrown on as it is. Any other is a refusal: a throw with no why, one of a class of its
 * own, which is named to be caught, and a value held and thrown later. Whether a why is a good one is the review's to say.
 */

const REFUSED =
  "A refusal is returned, as a typed result, never thrown. What can't happen says why above it, `// can't happen: <why>`. The world outside failing is given back too, or refused by the schema that reads what came of it.";
const LOUD =
  "Fails loudly: the world outside may fail here, and nothing catches it. Give the failure back, or have the schema that reads what came of it refuse it.";

/** What a throw is: one that says why it's there, one a `catch` passes on, or a refusal. */
type Throw = "can't happen" | "fails loudly" | "passed on" | "refusal";

const classNameSchema = defaultBranded("ErrorClassName", z.string().min(1)).schema();
const optionsSchema = z.tuple([z.strictObject({ loud: z.array(classNameSchema) }).optional()]);
/** The error classes that may be thrown under `// fails loudly:`. */
const loudIn = (options: Context["options"]): ReadonlySet<Name> =>
  new Set<Name>(optionsSchema.parse(options)[0]?.loud);

const WHY = /^\/\/ (?<said>can't happen|fails loudly): \S/u;

/** The first line of the comment that ends just above `line`, which is counted from 1; "" with none there. */
const commentAbove = (
  lines: readonly SourceText[],
  line: ESTree.Node["loc"]["start"]["line"],
): SourceText => {
  const above = lines.slice(0, line - 1).map((each) => each.trim());
  const started = above.findLastIndex((each) => !each.startsWith("//"));
  return above[started + 1] ?? "";
};

/** What the nearest `catch` around `node`, in its own function, calls what it caught. */
const caughtAround = (node: ESTree.Node | null): Name | undefined => {
  if (node === null || FUNCTIONS.has(node.type)) {
    return undefined;
  }
  if (node.type === "CatchClause") {
    return node.param?.type === "Identifier" ? node.param.name : undefined;
  }
  return caughtAround(node.parent);
};

/** The class whose new error is thrown, `Error` or one of its own; undefined for a value held. */
const classThrown = ({ argument }: ESTree.ThrowStatement): Name | undefined =>
  argument.type === "NewExpression" && argument.callee.type === "Identifier"
    ? argument.callee.name
    : undefined;

/** Whether what's thrown is what the `catch` around it caught. */
const isPassedOn = ({ argument, parent }: ESTree.ThrowStatement): boolean =>
  argument.type === "Identifier" && argument.name === caughtAround(parent);

/** What the comment above a throw says of it, by its first words; undefined where it says neither. */
const saidAbove = (node: ESTree.ThrowStatement, { sourceCode }: Context) =>
  WHY.exec(commentAbove(sourceCode.lines, node.loc.start.line))?.groups?.said;

const throwOf = (node: ESTree.ThrowStatement, context: Context): Throw => {
  if (isPassedOn(node)) {
    return "passed on";
  }
  const said = saidAbove(node, context);
  const thrown = classThrown(node) ?? "";
  if (said === "fails loudly" && (thrown === "Error" || loudIn(context.options).has(thrown))) {
    return "fails loudly";
  }
  return said === "can't happen" && thrown === "Error" ? "can't happen" : "refusal";
};

/** A rule reporting each throw that is `reported`. */
const throwRule = (reported: Throw, message: SourceText): Rule =>
  defineRule({
    meta: {
      schema: [
        {
          type: "object",
          properties: { loud: { type: "array", items: { type: "string" } } },
          required: ["loud"],
          additionalProperties: false,
        },
      ],
    },
    create: (context) => ({
      ThrowStatement: (node) => {
        if (throwOf(node, context) === reported) {
          context.report({ node, message });
        }
      },
    }),
  });

const noThrow = throwRule("refusal", REFUSED);
const throwFailsLoudly = throwRule("fails loudly", LOUD);

export { noThrow, throwFailsLoudly };
export default definePlugin({
  meta: { name: "unwritable" },
  rules: { "no-throw": noThrow, "throw-fails-loudly": throwFailsLoudly },
});
