import { readFileSync } from "node:fs";
import { join, matchesGlob, posix } from "node:path";
import type { Inferred } from "dalbo-brands";
import { type RepoPath, repoPathSchema } from "dalbo-limits";
import { codeLineSchema } from "#src/codemod.contract.ts";
import type { Among } from "#src/move/among.ts";
import type { PackageAt } from "#src/move/packages/packageAt.ts";
import { ruleLeftSchema } from "#src/moving.contract.ts";
import type { Text } from "#src/sweeps/code.ts";
import { isUnder } from "#src/workspace/project.ts";

/** The folders and patterns that a file's move takes it out of, or brings it under (slice-064b, Design 9). */

export type RuleLeft = Inferred<typeof ruleLeftSchema>;

/** The root's own configs, but the approved lists and what an install writes; and the source of what holds our rules. */
const saysRules = (file: RepoPath): boolean =>
  (/^(?:\.moon\/.+|[^/]+)\.(?:ts|json|ya?ml)$/u.test(file) &&
    !/\.approved\.json$|^pnpm-lock/u.test(file)) ||
  /^packages\/(?:limits|lint)\/src\//u.test(file);

/** A string that has a `/`, in quotes of any kind. */
const PATTERN = /(?<quote>["'`])(?<said>[^"'`\n]*\/[^"'`\n]*)\k<quote>/gu;

/** One of them, where it's written. */
interface Pattern {
  readonly file: RepoPath;
  readonly line: RuleLeft["line"];
  readonly covers: RuleLeft["covers"];
  readonly matches: (path: Text) => boolean;
}

const coversBy = (said: Text) => {
  const pattern = posix.normalize(said.replace(/^!/u, "")).replace(/(?<=.)\/$/u, "");
  return /[*?{[]/u.test(pattern)
    ? (path: Text) => matchesGlob(path, pattern)
    : (path: Text) => path === pattern || path.startsWith(`${pattern}/`);
};

const covered = ruleLeftSchema.shape.covers;

const patternsIn = (file: RepoPath, text: Text): readonly Pattern[] =>
  text.split("\n").flatMap((line, at) =>
    [...line.matchAll(PATTERN)]
      .map(([whole]) => whole.slice(1, -1))
      .map((said) => ({
        file,
        line: codeLineSchema.parse(at + 1),
        covers: covered.parse(said),
        matches: coversBy(said),
      })),
  );

/** A path as it's read from the root, and from the package it's in. */
const readings = (path: RepoPath, home: PackageAt | undefined): readonly [Text, Text] => [
  path,
  home !== undefined && isUnder(path, home.folder) ? posix.relative(home.folder, path) : path,
];

const leftBy = (
  { matches, ...pattern }: Pattern,
  [from, to]: readonly [RepoPath, RepoPath],
  homeOf: Among["homeOf"],
): readonly RuleLeft[] => {
  const [before, itsBefore] = readings(from, homeOf(from));
  const [after, itsAfter] = readings(to, homeOf(to));
  const both: readonly (readonly [Text, Text])[] = [
    [before, after],
    [itsBefore, itsAfter],
  ];
  const parts = both.find(([was, now]) => matches(was) !== matches(now));
  if (parts === undefined) return [];
  const only = matches(parts[0]) ? "the-old-place" : "the-new-place";
  return [{ ...pattern, only, moved: repoPathSchema.parse(to) }];
};

export const rulesLeft = ({ root, files, moved, homeOf }: Among): readonly RuleLeft[] =>
  files
    .filter((file) => saysRules(file))
    .flatMap((file) => patternsIn(file, readFileSync(join(root, file), "utf8")))
    .flatMap((pattern) => [...moved].flatMap((each) => leftBy(pattern, each, homeOf)));
