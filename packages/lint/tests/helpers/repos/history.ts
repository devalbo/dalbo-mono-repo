import { type Commit, commitSchema } from "dalbo-facts";
import { fileTextSchema } from "dalbo-limits";
import { codeSmellsDailySchema } from "#src/codeSmells/codeSmells.contract.ts";
import type { CodeSmellsDaily } from "#src/codeSmells/codeSmells.contract.ts";
import { codeSmellsDaily, logTextSchema } from "#src/codeSmells/daily/command.ts";
import type { Count, Json, Words } from "#tests/helpers/written.ts";

/** `main`'s history as the dailies' part reads it, git stood in: each land with the list it left, and what else it changed. */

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

/** The report over `lands`, oldest first, from after the land at `since`, or from the first. */
export const reportOver = (
  lands: readonly Land[],
  since: Count | null = null,
): ReturnType<typeof codeSmellsDaily> => {
  const texts = new Map(
    lands.flatMap(({ list, oxlint = "1.98.0", limits }, at): readonly AtCommit[] => [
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
  const log = lands
    .map(({ changed = ["packages/p/src/a.ts"] }, at) =>
      [`\u0001${commitAt(at)}${at === 0 ? " " : ` ${commitAt(at - 1)}`}`, "", ...changed, ""].join(
        "\n",
      ),
    )
    .slice(since === null ? 0 : since + 1)
    .toReversed();
  return codeSmellsDaily(since === null ? [] : ["--since", commitAt(since)], {
    head: () => commitAt(lands.length - 1),
    logSince: () => logTextSchema.parse(log.join("")),
    textAt: (commit, path) =>
      fileTextSchema.nullable().parse(texts.get(`${commit}:${path}`) ?? null),
  });
};

/** The day's object, where the report gave one. */
export const dailyOver = (lands: readonly Land[], since: Count | null = null): CodeSmellsDaily =>
  codeSmellsDailySchema.parse(JSON.parse(reportOver(lands, since).lines.join("\n")));
