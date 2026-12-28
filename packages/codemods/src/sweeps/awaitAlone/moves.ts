import type { AwaitExpression, SourceFile } from "ts-morph";
import type { CodeName, CodemodsFile, Left } from "#src/codemod.contract.ts";
import type { Code } from "#src/sweeps/code.ts";
import { type Edit, pieceOf, pieceWith } from "#src/sweeps/edits.ts";
import type { IsPure } from "#src/sweeps/pure.ts";
import { calledIn, keyOf, namesFor } from "./naming.ts";
import { type Place, placeOf } from "./placing.ts";
import { awaitsNotAlone, standingOf } from "./standing.ts";
import { reachOf, type Reach, takenIn } from "./taken.ts";

/** Every await of a file that moves, planned before any is moved (slice-064a, Design 8). */

/** An await that moves: where to, its name, and what's put where it was. */
export interface Move {
  readonly awaited: AwaitExpression;
  readonly called: CodeName | null;
  readonly name: CodeName;
  readonly at: Exclude<Place, { readonly kind: "left" }>;
  readonly reach: Reach;
  /** The await as it's written in its `const`, those that moved out of it by their names. */
  readonly declared: Edit["text"];
  readonly put: Edit;
}

/** What's found in a file so far, in the order the awaits run. */
export interface Found {
  readonly moves: readonly Move[];
  readonly left: ReadonlyMap<AwaitExpression, Left["left"]>;
}

/** The first line of a block made of an arrow's body, its `const`s, and its end; or the `const`s before a statement. */
const placedAt = ({ kind, at }: Move["at"], moves: readonly Move[]): readonly Edit[] => {
  const { from, to } = pieceOf(at);
  const consts = moves.map(({ name, declared }) => `const ${name} = ${declared};\n`).join("");
  return kind === "statement"
    ? [{ from, to: from, text: consts }]
    : [
        { from, to: from, text: `{\n${consts}return ` },
        { from: to, to, text: ";\n}" },
      ];
};

/** The edits that make these moves: each await's name put where it was, and its `const` where it goes. */
export const editsOf = (moves: readonly Move[]): readonly Edit[] => [
  ...moves.map(({ put }) => put),
  ...[...Map.groupBy(moves, ({ at }) => at.at).values()].flatMap((each) =>
    each.slice(0, 1).flatMap(({ at }) => placedAt(at, each)),
  ),
];

/** `{ hash: await x() }` is `{ hash }` where that's its name. */
const putFor = (awaited: AwaitExpression, name: CodeName): Edit => {
  const standing = standingOf(awaited);
  const replaced = keyOf(standing) === name ? standing.getParentOrThrow() : awaited;
  return { ...pieceOf(replaced), text: name };
};

/** What one of a file's awaits comes to, after those before it. */
export const planned = (file: SourceFile, isPure: IsPure, given: CodemodsFile["names"]): Found => {
  const whole = file.getFullText();
  return awaitsNotAlone(file).reduce<Found>(
    ({ moves, left }, awaited) => {
      const leave = (why: Left["left"]): Found => ({
        moves,
        left: new Map([...left, [awaited, why]]),
      });
      const standing = standingOf(awaited);
      const isMoved = (node: Code) => moves.some((each) => each.awaited === node);
      const at = placeOf(standing, { isPure, isMoved });
      if (at.kind === "left") return leave(at.left);
      const reach = reachOf(awaited);
      const taken = takenIn(reach, moves);
      const name = namesFor(awaited, standing, given).find((each) => !taken.has(each));
      const called = calledIn(awaited);
      if (name === undefined) return leave({ why: "no-name", called });
      const declared = pieceWith(whole, pieceOf(awaited), editsOf(moves));
      const move = { awaited, called, name, at, reach, declared, put: putFor(awaited, name) };
      return { moves: [...moves, move], left };
    },
    { moves: [], left: new Map() },
  );
};
