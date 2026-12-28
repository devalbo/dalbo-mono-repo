import {
  type CheckExit,
  type CheckResult,
  countedCommitSchema,
  type ShownWords,
  shownWords,
} from "dalbo-brands";
import { type FilePath, filePathSchema, type FileText } from "dalbo-facts";
import { z } from "zod";
import { type ResultRead, resultIn } from "#src/counts/kept.ts";
import { betweenSaid, trendSaid } from "#src/counts/said.ts";

/** `pnpm counts:trend <folder> [--between <commit> <commit>]` (slice-023h). */

export const TREND_USAGE = shownWords(
  "usage: pnpm counts:trend <folder> [--between <commit> <commit>]",
);

/** What's in the folder: each name in it, or in one of its folders; null where that isn't there. */
export interface TrendPorts {
  readonly namesIn: (...folders: readonly FilePath[]) => readonly FilePath[] | null;
  readonly read: (...path: readonly FilePath[]) => FileText;
}

export interface Answer {
  readonly exit: CheckExit;
  readonly lines: readonly ShownWords[];
}
const refused = (...lines: readonly ShownWords[]): Answer => ({ exit: 2, lines });

/** What's kept for a commit, and what's wrong with any of it. */
interface Kept {
  readonly results: readonly CheckResult[];
  readonly why: readonly ShownWords[];
}

/** One file: of its shape, and in the folder and under the name it says it is. */
const oneOf = (
  { read }: TrendPorts,
  [folder, commit]: readonly [FilePath, FilePath],
  file: FilePath,
): ResultRead => {
  const named = shownWords(`${commit}/${file}`);
  const one = resultIn(read(folder, commit, file), named);
  if (one.is === "wrong") return one;
  const { result } = one;
  const says = `${result.commit}/${result.checker}.json`;
  return says === named ? one : { is: "wrong", why: shownWords(`${named} says it's ${says}`) };
};

/** All that's kept for a commit; a hidden file, as macOS leaves, is nobody's. */
const keptFor = (ports: TrendPorts, folder: FilePath, commit: FilePath): Kept => {
  const files = (ports.namesIn(folder, commit) ?? []).filter((name) => !name.startsWith("."));
  if (files.length === 0)
    return { results: [], why: [shownWords(`nothing was kept for ${commit}`)] };
  const each = files.map((file) => oneOf(ports, [folder, commit], file));
  return {
    results: each.filter((one) => one.is === "read").map(({ result }) => result),
    why: each.filter((one) => one.is === "wrong").map(({ why }) => why),
  };
};

const between = (
  ports: TrendPorts,
  folder: FilePath,
  [first, second]: readonly [FilePath, FilePath],
): Answer => {
  const [was, now] = [keptFor(ports, folder, first), keptFor(ports, folder, second)];
  const wrong = [...was.why, ...now.why];
  return wrong.length > 0
    ? refused(...wrong)
    : { exit: 0, lines: betweenSaid(was.results, now.results) };
};

const isCommit = (name: FilePath) => countedCommitSchema.safeParse(name).success;

/** Every commit there is, and what's in the folder that isn't one, said. */
const overAll = (ports: TrendPorts, folder: FilePath): Answer => {
  const names = ports.namesIn(folder)?.filter((name) => !name.startsWith("."));
  if (names === undefined) return refused(shownWords(`${folder}: no such folder`));
  const each = names.filter((name) => isCommit(name)).map((name) => keptFor(ports, folder, name));
  if (each.length === 0) return refused(shownWords(`nothing is kept in ${folder}`));
  const wrong = each.flatMap(({ why }) => why);
  if (wrong.length > 0) return refused(...wrong);
  const others = names
    .filter((name) => !isCommit(name))
    .map((name) => shownWords(`not read: ${name} isn't a commit's folder`));
  return { exit: 0, lines: [...trendSaid(each.flatMap(({ results }) => results)), ...others] };
};

const argvSchema = z.union([
  z.tuple([filePathSchema]),
  z.tuple([filePathSchema, z.literal("--between"), filePathSchema, filePathSchema]),
]);

export const trendRun = (argv: Readonly<typeof process.argv>, ports: TrendPorts): Answer => {
  const asked = argvSchema.safeParse(argv).data;
  if (asked === undefined) return refused(TREND_USAGE);
  const [folder, , first, second] = asked;
  return first === undefined || second === undefined
    ? overAll(ports, folder)
    : between(ports, folder, [first, second]);
};
