import { SyntaxKind } from "ts-morph";
import { codeLineSchema, type Left } from "#src/codemod.contract.ts";
import type { Sweep } from "./sweep.ts";
import { matchedIn } from "./vitestsExpect.ts";

/**
 * strict-equal: `toEqual` becomes `toStrictEqual` on what vitest's `expect` gives, and nothing else (slice-064a, Design 7). One after `.not` is left: made
 * strict it's easier to pass, and no run would show it.
 */
export const strictEqual: Sweep = ({ files, pathOf }) => {
  const found = files
    .flatMap((file) => file.getDescendantsOfKind(SyntaxKind.CallExpression))
    .flatMap((call) => matchedIn(call))
    .filter(({ matcher }) => matcher.getText() === "toEqual")
    .map(({ matcher, between }) => ({
      matcher,
      negated: between.some((each) => each.getText() === "not"),
    }));
  const left = found
    .filter(({ negated }) => negated)
    .map(({ matcher }): Left => ({
      file: pathOf(matcher.getSourceFile()),
      line: codeLineSchema.parse(matcher.getStartLineNumber()),
      left: { why: "negated" },
    }));
  const changing = found.filter(({ negated }) => !negated).map(({ matcher }) => matcher);
  const places = changing.map((name) => pathOf(name.getSourceFile()));
  for (const name of changing) name.replaceWithText("toStrictEqual");
  return { places, left, names: [], grown: [] };
};
