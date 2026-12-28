import type { SourceFile } from "ts-morph";
import {
  type CodemodAsked,
  type CodemodReport,
  codeLineSchema,
  placeCountSchema,
} from "#src/codemod.contract.ts";
import { isFunction } from "#src/sweeps/code.ts";
import { type Edit, edited, pieceOf, pieceWith } from "#src/sweeps/edits.ts";
import { pureBy } from "#src/sweeps/pure.ts";
import type { Sweep, Sweeping } from "#src/sweeps/sweep.ts";
import { listsApart } from "./lists.ts";
import { editsOf, type Move, planned } from "./moves.ts";

/**
 * await-alone: each await that doesn't stand alone moves to a `const` before its statement, named for what it holds (slice-064a, Design 8). It adds a line for each, so what comes near its
 * longest is told of.
 */

type Asked = Extract<CodemodAsked, { readonly codemod: "await-alone" }>;
type Grown = CodemodReport["grown"][number];

const linesIn = (text: Edit["text"]) => text.replace(/\n$/u, "").split("\n").length;

/** The functions of a file, and the file, that these edits make longer, to `tellFrom` lines or more. By the line each begins at now, since it's split before. */
const grownIn = (
  file: SourceFile,
  edits: readonly Edit[],
  { longestFunction, longestFile }: Asked,
): readonly Omit<Grown, "file">[] => {
  const whole = file.getFullText();
  const all = { from: 0, to: whole.length };
  const functions = file
    .getDescendants()
    .filter((each) => isFunction(each))
    .map((each) => ({
      piece: pieceOf(each),
      functionAt: codeLineSchema.parse(each.getStartLineNumber()),
      tellFrom: longestFunction.tellFrom,
    }));
  return [...functions, { piece: all, functionAt: null, tellFrom: longestFile.tellFrom }]
    .map(({ piece, functionAt, tellFrom }) => ({
      functionAt,
      tellFrom,
      before: linesIn(whole.slice(piece.from, piece.to)),
      after: linesIn(pieceWith(whole, piece, edits)),
    }))
    .filter(({ before, after, tellFrom }) => after > before && after >= tellFrom)
    .map(({ functionAt, after }) => ({ functionAt, lines: codeLineSchema.parse(after) }));
};

/** Each name given, by the function it's for, the most given first. */
const namesOf = (moves: readonly Move[]): CodemodReport["names"] =>
  [...Map.groupBy(moves, ({ called, name }) => `${String(called)} ${name}`).values()]
    .toSorted((one, other) => other.length - one.length)
    .flatMap((each) =>
      each.slice(0, 1).map(({ called, name }) => ({
        called,
        given: name,
        times: placeCountSchema.parse(each.length),
      })),
    );

const sweptIn = (asked: Asked, file: SourceFile, sweeping: Sweeping) => {
  const path = sweeping.pathOf(file);
  const { moves, left } = planned(file, pureBy(sweeping), sweeping.kept.names);
  const edits = editsOf(moves);
  return {
    file,
    edits,
    moves,
    places: moves.map(() => path),
    left: [...left].map(([awaited, why]) => ({
      file: path,
      line: codeLineSchema.parse(awaited.getStartLineNumber()),
      left: why,
    })),
    grown: grownIn(file, edits, asked).map((each) => ({ file: path, ...each })),
  };
};

export const awaitAlone =
  (asked: Asked): Sweep =>
  (sweeping) => {
    const lists = sweeping.files.map((file) => ({ file, lists: listsApart(file) }));
    const listed = lists.flatMap(({ file, lists: each }) =>
      each.flatMap(({ awaits }) => awaits.map(() => sweeping.pathOf(file))),
    );
    for (const { file, lists: each } of lists) {
      edited(
        file,
        each.map(({ edit }) => edit),
      );
    }
    const swept = sweeping.files.map((file) => sweptIn(asked, file, sweeping));
    for (const { file, edits } of swept) edited(file, edits);
    return {
      places: [...listed, ...swept.flatMap(({ places }) => places)],
      left: swept.flatMap(({ left }) => left),
      names: namesOf(swept.flatMap(({ moves }) => moves)),
      grown: swept.flatMap(({ grown }) => grown),
    };
  };
