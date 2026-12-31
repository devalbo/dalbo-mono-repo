import { fileTextSchema as printedSchema } from "dalbo-facts";
import { fileTextSchema, type RepoPath } from "dalbo-limits";
import { z } from "zod";
import type { Ran } from "#src/counts/keepCommand.ts";
import { resultText } from "#src/counts/kept.ts";
import { listsTodayRun } from "#src/counts/today/command.ts";
import type { TodayPorts } from "#src/counts/today/listed.ts";
import { count, type CountSaid, resultWith } from "#tests/helpers/results.ts";
import type { Json, Words } from "#tests/helpers/written.ts";

/** A repo for `lists:today`, its checks stood in by what each printed (src/counts/today/command.ts; slice-047d). */

/** What a check printed, as words. */
export const printed = (text: Words): Ran["stdout"] => printedSchema.parse(text);
export const NAKED = "naked-types.approved.json";
export const SIZES = "folder-sizes.approved.json";
export const NOTHING = printedSchema.parse("");
export const nakedOf = (most: CountSaid["many"]): Words =>
  JSON.stringify({ approvedBy: [], rows: [{ file: "a.ts", most }], forGood: [] });
export const SIZED = JSON.stringify({ approvedBy: [], rows: [{ folder: "src", most: 14 }] });

/** What a check printed: its result, over these counts. */
const counted = (checker: Words, counts: readonly CountSaid[]): Ran => ({
  exit: 0,
  stdout: printedSchema.parse(resultText(resultWith({ checker, counts }))),
  stderr: NOTHING,
});
export const RAN = {
  "naked-types": counted("naked-types", [count("string", "a.ts", 2, true)]),
  "folder-sizes": counted("folder-sizes", [count("entries", "src", 14, true)]),
  "coverage-exclusions-approved": counted("coverage-exclusions-approved", []),
};

interface Given {
  readonly files: Readonly<Record<Words, Words>>;
  /** What each check there printed: `RAN` where it's left out. */
  readonly ran?: Readonly<Record<Words, Ran>>;
  readonly own?: TodayPorts["own"];
}
interface Repo {
  readonly answer: (
    ...argv: Parameters<typeof listsTodayRun>[0]
  ) => ReturnType<typeof listsTodayRun>;
  readonly written: readonly (readonly [file: RepoPath, text: Json])[];
}
/** The command over `files`, only the checks in `ran` there, and what it wrote. */
export const repoWith = ({ files, ran, own }: Given): Repo => {
  const texts = new Map(Object.entries(files));
  const said = new Map(Object.entries(ran ?? RAN));
  const written: (readonly [file: RepoPath, text: Json])[] = [];
  const answer: Repo["answer"] = (...argv) =>
    listsTodayRun(argv, {
      readText: (path) => fileTextSchema.nullable().parse(texts.get(path) ?? null),
      write: (file, text) => {
        written.push([file, z.json().parse(JSON.parse(text))]);
      },
      isHere: ({ checker }) => said.has(checker),
      run: ({ checker }) =>
        Promise.resolve(said.get(checker) ?? { exit: null, stdout: NOTHING, stderr: NOTHING }),
      packages: () => [],
      own: own ?? new Map(),
    });
  return { answer, written };
};
