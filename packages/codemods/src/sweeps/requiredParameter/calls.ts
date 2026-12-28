import { type CallExpression, type SourceFile, SyntaxKind } from "ts-morph";
import type { Code } from "../code.ts";
import type { Sweeping } from "../sweep.ts";

/** Every call of a function, by its name; or why they can't all be seen (slice-064a, Design 9). */

/** The calls, or in words why not. */
export type Calls =
  | { readonly kind: "found"; readonly calls: readonly CallExpression[] }
  | { readonly kind: "unseen"; readonly why: ReturnType<Code["getText"]> };

/** A name a function's called by, and where it's used. */
export interface CalledBy extends Code {
  readonly findReferencesAsNodes: () => readonly Used[];
}

type Used = Code & {
  readonly getSourceFile: () => SourceFile;
  readonly getStartLineNumber: () => ReturnType<Code["getStart"]>;
};

const NAMING: ReadonlySet<SyntaxKind> = new Set<SyntaxKind>([
  SyntaxKind.ImportSpecifier,
  SyntaxKind.ExportSpecifier,
]);

/** The call `use` is the called name of, `f(…)` or `o.f(…)`. */
const callOf = (use: Code): CallExpression | undefined => {
  const access = use.getParentIfKind(SyntaxKind.PropertyAccessExpression);
  const called = access?.getNameNode() === use ? access : use;
  const call = called.getParentIfKind(SyntaxKind.CallExpression);
  return call?.getExpression() === called ? call : undefined;
};

const isSpread = (call: CallExpression): boolean =>
  call.getArguments().some((each) => each.getKind() === SyntaxKind.SpreadElement);

/** Whether it's the name where the function's defined: `const f =`, or `function f`. */
const isDefinition = (use: Code): boolean =>
  (
    use.getParentIfKind(SyntaxKind.FunctionDeclaration) ??
    use.getParentIfKind(SyntaxKind.VariableDeclaration)
  )?.getNameNode() === use;

export const callsOf = (name: CalledBy, pathOf: Sweeping["pathOf"]): Calls => {
  const uses = name
    .findReferencesAsNodes()
    .filter((use) => !isDefinition(use) && !NAMING.has(use.getParentOrThrow().getKind()))
    .map((use) => ({
      call: callOf(use),
      at: `${pathOf(use.getSourceFile())}:${use.getStartLineNumber()}`,
    }));
  const asValue = uses.find(({ call }) => call === undefined);
  if (asValue !== undefined)
    return { kind: "unseen", why: `it's used as a value at ${asValue.at}` };
  const spread = uses.find(({ call }) => call !== undefined && isSpread(call));
  if (spread !== undefined) {
    return { kind: "unseen", why: `a call spreads its arguments at ${spread.at}` };
  }
  return { kind: "found", calls: uses.flatMap(({ call }) => (call === undefined ? [] : [call])) };
};
