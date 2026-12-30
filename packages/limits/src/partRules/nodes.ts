import type { Argv } from "#src/report.ts";

/** What the rules of part-rules read of the parser's nodes, each with the few parts they read (slices 063 and 062e). */

/** What the parser calls a node, and what the code has in it. */
export type Text = Argv[number];
export interface Node {
  readonly type: Text;
}
export interface Quasi extends Node {
  readonly value: { readonly cooked: Text | null };
}
/** What a literal has: a text, a number, a pattern, or null. */
export type Value = { readonly toString: () => Text } | null;
/** A name or a text: a literal's is its value, and a template's is in its quasis. */
export interface Written extends Node {
  readonly name?: Text | Node;
  readonly value?: Value;
  readonly quasis?: readonly Quasi[];
}
/** The name of a thing's part: as it is, or as a text. */
export interface Named extends Node {
  readonly name?: Value;
  readonly value?: Value;
}
export interface Keyed extends Node {
  readonly key: Named;
}
export interface Member extends Node {
  readonly property: Named;
}
export interface Found {
  readonly node: Node;
  readonly message: Text;
}
export interface Context {
  readonly report: (found: Found) => void;
}
