import { type Commit, commitSchema, filePathSchema, fileTextSchema } from "dalbo-facts";
import { messageFreeTextSchema } from "dalbo-version-control";
import { answers } from "dalbo-version-control/shared-test";
import { codeSmellsDailySchema } from "#src/codeSmells/codeSmells.contract.ts";
import type { CodeSmellsDaily } from "#src/codeSmells/codeSmells.contract.ts";
import { type AsksDaily, codeSmellsDaily } from "#src/codeSmells/daily/command.ts";
import type { Count, Json, Words } from "#tests/helpers/written.ts";

/** `main`'s history as the dailies' part reads it, version control stood in: each land with the list it left, and what else it changed. */

/** A list as it was written at some commit, by whichever schema there was then: its smells any words, its approval a sentence or in parts. */
interface ListWritten {
  readonly approvedBy: Json;
  readonly rows: readonly Readonly<Record<"smell", Words>>[];
}
/** One land: its list (null for none, `{` for one that isn't JSON), the files it changed, and its oxlint, null where package.json can't be read. */
interface Land {
  readonly list: ListWritten | "{" | null;
  readonly changed?: readonly Words[];
  readonly oxlint?: Words | null;
  /** `packages/p`'s own limits, in its package.json; none where it has no package.json yet. */
  readonly limits?: Json | undefined;
}
/** A file at a commit, `<commit>:<path>`, and its text; null where it isn't there. */
type AtCommit = readonly [at: Words, text: Words | null];

/** The commit of the land at `at`, from 0. */
export const commitAt = (at: Count): Commit => commitSchema.parse(String(at).padStart(40, "0"));

/** What a land has where a test doesn't say. */
const USUAL = { changed: ["packages/p/src/a.ts"], oxlint: "1.98.0" };

/** What version control says of `given`, oldest first. */
export const asksOver = (given: readonly Land[]): AsksDaily => {
  const lands = given.map((land) => ({ ...USUAL, ...land }));
  const texts = new Map(
    lands.flatMap(({ list, oxlint, limits }, at): readonly AtCommit[] => [
      [
        `${commitAt(at)}:code-smells.approved.json`,
        list === null || list === "{" ? list : JSON.stringify(list),
      ],
      [
        `${commitAt(at)}:package.json`,
        oxlint === null ? "{" : JSON.stringify({ devDependencies: { oxlint } }),
      ],
      [
        `${commitAt(at)}:packages/p/package.json`,
        limits === undefined ? null : JSON.stringify({ name: "p", limits }),
      ],
    ]),
  );
  const steps = lands
    .map(({ changed }, at) => ({
      commit: commitAt(at),
      parents: at === 0 ? [] : [commitAt(at - 1)],
      message: messageFreeTextSchema.parse("a land"),
      files: changed.map((file) => filePathSchema.parse(file)),
    }))
    .toReversed();
  return {
    at: () => answers(commitAt(lands.length - 1)),
    steps: (_root, after) =>
      answers(after === null ? steps : steps.slice(0, lands.length - 1 - Number(after))),
    textsAt: (_root, commit, paths) =>
      answers(
        paths.map((path) =>
          fileTextSchema.nullable().parse(texts.get(`${commit}:${path}`) ?? null),
        ),
      ),
  };
};

/** The report over `lands`, oldest first, from after the land at `since`, or from the first. */
export const reportOver = (
  lands: readonly Land[],
  since: Count | null,
): ReturnType<typeof codeSmellsDaily> =>
  codeSmellsDaily(since === null ? [] : ["--since", commitAt(since)], asksOver(lands));

/** The day's object, where the report gave one. */
export const dailyOver = async (
  lands: readonly Land[],
  since: Count | null,
): Promise<CodeSmellsDaily> => {
  const { lines } = await reportOver(lands, since);
  return codeSmellsDailySchema.parse(JSON.parse(lines.join("\n")));
};
