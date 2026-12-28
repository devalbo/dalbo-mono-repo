import type { ShownWords } from "dalbo-brands";
import type { NakedType } from "./naked.contract.ts";

/**
 * The rule that finds a `string` or `number` written as a type (slice-038b, Design 3), a plugin for the lint, by
 * oxlint.json beside it and by nothing else, through bin/nakedTypesPlugin.ts, since oxlint takes a plugin by its default
 * export: in `pnpm check`'s own lint every listed file would fail. It only finds;
 * check.ts judges. The nodes have the few parts it reads.
 */

type Word = NakedType["word"];
/** What the parser calls a node, and what the code calls a name. */
type Text = ReturnType<ShownWords["trim"]>;
interface Node {
  readonly type: Text;
}
interface Name extends Node {
  readonly name?: Text;
}
interface Argument extends Node {
  readonly exprName?: Name;
}
interface Reference extends Node {
  readonly typeName: Name;
  readonly typeArguments?: { readonly params: readonly Argument[] } | null;
}
interface Indexed extends Node {
  readonly indexType: Node;
}
interface Found {
  readonly node: Node;
  readonly message: `a naked ${Word}: give it its brand`;
}
interface Context {
  readonly report: (found: Found) => void;
}

/** The same two by another name: `String`, and `ReturnType<typeof String>`, which bfg's raw-type finds too. */
const BY_NAME = new Map<Text | null, Word>([
  ["String", "string"],
  ["Number", "number"],
]);

/** The name a reference comes to: its own, or that of the function whose result it is. None for `z.String`. */
const nameOf = ({ typeName, typeArguments }: Reference): Text | null => {
  if (typeName.type !== "Identifier") return null;
  const argument = typeArguments?.params[0];
  const named =
    typeName.name === "ReturnType" && argument?.type === "TSTypeQuery"
      ? argument.exprName
      : typeName;
  return named?.name ?? null;
};

const noNakedTypes = {
  create: (context: Context) => {
    const refuse = (word: Word, node: Node): void => {
      context.report({ node, message: `a naked ${word}: give it its brand` });
    };
    /** The `number` of each `X[number]`, which says "one of this list's items": seen before the word within it is. */
    const indexes = new Set<Node>();
    return {
      TSIndexedAccessType: ({ indexType }: Indexed) => {
        indexes.add(indexType);
      },
      TSStringKeyword: (node: Node) => {
        refuse("string", node);
      },
      TSNumberKeyword: (node: Node) => {
        if (!indexes.has(node)) refuse("number", node);
      },
      TSTypeReference: (node: Reference) => {
        const word = BY_NAME.get(nameOf(node));
        if (word !== undefined) refuse(word, node);
      },
    };
  },
};

export const nakedTypesPlugin = {
  meta: { name: "brands" },
  rules: { "no-naked-types": noNakedTypes },
};
