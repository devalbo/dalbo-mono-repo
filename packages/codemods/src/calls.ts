import { freeTextSchema } from "@brute-force-games/brands";
import type { FreeText } from "@brute-force-games/brands";
import { Node } from "ts-morph";
import type { CallExpression, Identifier } from "ts-morph";

/**
 * A function's calls, found by the compiler from its name (slice-228): what required-parameter and
 * add-parameter change. A function used any other way than called (passed as a value, its own
 * member called) or called with spread arguments has calls these can't see or count, so they say
 * so rather than change only some.
 */

/** A use of a function's name that isn't a call: an import, an export or its own declaration. */
const isNamingOnly = (use: Node, name: Identifier): boolean => {
  const parent = use.getParentOrThrow();
  return use === name || Node.isImportSpecifier(parent) || Node.isExportSpecifier(parent);
};

/** The call `use` makes, where it's the called name (`f(…)` or `o.f(…)`); none otherwise. */
const callOf = (use: Node): CallExpression | null => {
  const parent = use.getParentOrThrow();
  const called =
    Node.isPropertyAccessExpression(parent) && parent.getNameNode() === use ? parent : use;
  const call = called.getParent();
  return Node.isCallExpression(call) && call.getExpression() === called ? call : null;
};

/** What a note needs of a node to say where it is: its file and its first line. */
type Placed = Pick<Node, "getSourceFile" | "getStartLineNumber">;

/** Where `node` is, for a note: its file's path and line. */
const whereIs = (node: Placed): string =>
  `${node.getSourceFile().getFilePath()}:${String(node.getStartLineNumber())}`;

/** Why a default stays where it is, said in a note. */
interface Left {
  readonly kind: "left";
  readonly why: FreeText;
}

/** A default left, and why. */
const leftBecause = (text: string): Left => ({ kind: "left", why: freeTextSchema.parse(text) });

/** One use of a function's name that's a call it can give a default to. */
interface Called {
  readonly kind: "call";
  readonly call: CallExpression;
}

/** Every call a function has, its defaults' to give. */
interface Found {
  readonly kind: "found";
  readonly calls: readonly CallExpression[];
}

/** A use of a function's name: a call a default can be given to, or why there's none. */
const calledAt = (use: Node): Called | Left => {
  const call = callOf(use);
  if (call === null) {
    return leftBecause(`its function is used as a value at ${whereIs(use)}`);
  }
  return call.getArguments().some((argument) => Node.isSpreadElement(argument))
    ? leftBecause(`a call spreads its arguments at ${whereIs(call)}`)
    : { kind: "call", call };
};

/** Every call to the function `name` names, or why its defaults can't be moved. */
const callsOf = (name: Identifier | null): Found | Left => {
  if (name === null) {
    return leftBecause("its function has no name its calls are found by");
  }
  const uses = name
    .findReferencesAsNodes()
    .filter((use) => !isNamingOnly(use, name))
    .map((use) => calledAt(use));
  const refused = uses.find((use): use is Left => use.kind === "left");
  return (
    refused ?? {
      kind: "found",
      calls: uses.filter((use): use is Called => use.kind === "call").map(({ call }) => call),
    }
  );
};

export type { Found, Left };
export { callsOf, leftBecause, whereIs };
