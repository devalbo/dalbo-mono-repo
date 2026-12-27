import type { NakedType } from "./naked.contract.ts";

/**
 * The rule that finds a `string` or `number` written as a type (slice-038b, Design 3), a plugin for the lint, by
 * oxlint.json beside it and by nothing else: in `pnpm check`'s own lint every listed file would fail. It only finds;
 * check.ts judges. The nodes have the few parts it reads.
 */

type Word = NakedType["word"];
interface Name {
  readonly type: unknown;
  readonly name?: unknown;
}
interface Argument {
  readonly type: unknown;
  readonly exprName?: Name;
}
interface Reference {
  readonly typeName: Name;
  readonly typeArguments?: { readonly params: readonly Argument[] } | null;
}
interface Indexed {
  readonly indexType: unknown;
}
interface Context {
  readonly report: (found: {
    readonly node: unknown;
    readonly message: `a naked ${Word}: give it its brand`;
  }) => void;
}

/** The same two by another name: `String`, and `ReturnType<typeof String>`, which bfg's raw-type finds too. */
const BY_NAME: ReadonlyMap<unknown, Word> = new Map([
  ["String", "string"],
  ["Number", "number"],
]);

/** The name a reference comes to: its own, or that of the function whose result it is. None for `z.String`. */
const nameOf = ({ typeName, typeArguments }: Reference): unknown => {
  if (typeName.type !== "Identifier") return null;
  const argument = typeArguments?.params[0];
  return typeName.name === "ReturnType" && argument?.type === "TSTypeQuery"
    ? argument.exprName?.name
    : typeName.name;
};

const noNakedTypes = {
  create: (context: Context) => {
    const refuse = (word: Word, node: unknown): void => {
      context.report({ node, message: `a naked ${word}: give it its brand` });
    };
    /** The `number` of each `X[number]`, which says "one of this list's items": seen before the word within it is. */
    const indexes = new Set<unknown>();
    return {
      TSIndexedAccessType: ({ indexType }: Indexed) => {
        indexes.add(indexType);
      },
      TSStringKeyword: (node: unknown) => {
        refuse("string", node);
      },
      TSNumberKeyword: (node: unknown) => {
        if (!indexes.has(node)) refuse("number", node);
      },
      TSTypeReference: (node: Reference) => {
        const word = BY_NAME.get(nameOf(node));
        if (word !== undefined) refuse(word, node);
      },
    };
  },
};

export default { meta: { name: "brands" }, rules: { "no-naked-types": noNakedTypes } };
