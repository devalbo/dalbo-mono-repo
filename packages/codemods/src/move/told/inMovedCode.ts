import type { RepoPath } from "dalbo-limits";
import { type SourceFile, SyntaxKind } from "ts-morph";
import { codeLineSchema } from "#src/codemod.contract.ts";
import { type Found, isInComment } from "#src/mentions/inCode.ts";
import type { Among } from "#src/move/among.ts";
import { importsOf } from "#src/move/imports/given.ts";
import { reachedFrom } from "#src/move/imports/reached.ts";
import type { MovingReport } from "#src/moving.contract.ts";
import type { Text } from "#src/sweeps/code.ts";
import { oldPathsFor } from "./oldPaths.ts";

/** What the code says of an old path, and isn't changed; and each line of a file that moves which works a path out from where it is (slice-064b, Design 10). */

type Mention = MovingReport["mentions"][number];
type At = Found["at"];

/** Where the old path is written. */
const written = (source: SourceFile, file: RepoPath, { moves, homeOf }: Among): readonly At[] =>
  oldPathsFor(moves, file, homeOf)
    .flatMap((said) => [...source.getFullText().matchAll(said)])
    .map(({ index }) => index);

/** Where a path is in a string by itself, as `vi.mock("./x.ts")` has it, and its file or this one moves. */
const mocked = (source: SourceFile, file: RepoPath, among: Among): readonly At[] => {
  const { moved, sources } = among;
  const isMoving = (words: Text) => {
    const reached = reachedFrom({ file, words }, among);
    return (
      reached.is === "path" &&
      (moved.has(reached.file) || (moved.has(file) && sources.has(reached.file)))
    );
  };
  return source
    .getDescendantsOfKind(SyntaxKind.StringLiteral)
    .filter((each) => /^(?:\.{1,2}\/|#)/u.test(each.getLiteralText()))
    .filter((each) => isMoving(each.getLiteralText()))
    .map((each) => each.getStart());
};

const BY_PLACE = /\bimport\.meta\.(?:dirname|filename|url|resolve)\b/gu;

const byPlace = (source: SourceFile, file: RepoPath, { moved }: Among): readonly At[] =>
  moved.has(file)
    ? [...source.getFullText().matchAll(BY_PLACE)]
        .map(({ index }) => index)
        .filter((at) => !isInComment(source, at))
    : [];

/** One file's, by where it is now, a line once for each kind. An import's own words aren't among them: those are rewritten. */
export const inMovedCode = (
  [file, source]: readonly [RepoPath, SourceFile],
  among: Among,
): readonly Mention[] => {
  const imports = importsOf(file, source);
  const isImport = (at: At) => imports.some(({ piece }) => at >= piece.from && at < piece.to);
  const told = (kind: Mention["in"], at: At): Mention => ({
    file,
    line: codeLineSchema.parse(source.getLineAndColumnAtPos(at).line),
    in: kind,
  });
  const all = [
    ...[...written(source, file, among), ...mocked(source, file, among)]
      .filter((at) => !isImport(at))
      .map((at) => told(isInComment(source, at) ? "comment" : "string", at)),
    ...byPlace(source, file, among).map((at) => told("by-place", at)),
  ];
  return [...new Map(all.map((each) => [`${each.line} ${each.in}`, each])).values()];
};
