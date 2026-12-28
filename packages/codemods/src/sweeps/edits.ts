import type { Node, SourceFile } from "ts-morph";

/** A file's text changed in places, all found before the first is changed, so none moves another. */

type Place = ReturnType<Node["getStart"]>;
type Text = ReturnType<Node["getText"]>;

/** What's from one place to another, put as `text`; where the two are one, put in there. */
export interface Edit {
  readonly from: Place;
  readonly to: Place;
  readonly text: Text;
}

/** A piece of a file, from one place to another. */
export type Piece = Pick<Edit, "from" | "to">;

export const pieceOf = (node: Pick<Node, "getStart" | "getEnd">): Piece => ({
  from: node.getStart(),
  to: node.getEnd(),
});

const isWithin = (inner: Piece, outer: Piece) => inner.from >= outer.from && inner.to <= outer.to;

/** Whether what's put in the place of `outer` has `inner` in it already. One put in at its edge is beside it. */
const isIn = (inner: Edit, outer: Edit) =>
  inner !== outer &&
  outer.from < outer.to &&
  isWithin(inner, outer) &&
  (inner.from < inner.to || (inner.from > outer.from && inner.to < outer.to));

/** A piece of `whole` with the edits that are all in it made; those put in at one place, in the order given. */
export const pieceWith = (whole: Text, piece: Piece, edits: readonly Edit[]): Text => {
  const inside = edits.filter((each) => isWithin(each, piece));
  const made = inside
    .filter((each) => !inside.some((outer) => isIn(each, outer)))
    .toSorted((one, other) => one.from - other.from || one.to - other.to);
  const befores = [piece.from, ...made.map(({ to }) => to)];
  return [
    ...made.map(({ from, text }, at) => `${whole.slice(befores[at], from)}${text}`),
    whole.slice(befores.at(-1), piece.to),
  ].join("");
};

export const edited = (file: SourceFile, edits: readonly Edit[]): void => {
  if (edits.length === 0) return;
  const whole = file.getFullText();
  file.replaceWithText(pieceWith(whole, { from: 0, to: whole.length }, edits));
};
