import { defaultBranded, shownWords } from "dalbo-brands";
import type { Inferred, ShownWords } from "dalbo-brands";
import { commitSchema } from "dalbo-facts";
import { type CheckReport, readJson, repoPathSchema } from "dalbo-limits";
import { z } from "zod";
import type { Argv } from "#src/codeSmells/asked.ts";
import { LIST_FILE } from "#src/codeSmells/check.ts";
import { codeSmellsListSchema } from "#src/codeSmells/codeSmells.contract.ts";
import { changesCounts, landingRead } from "./landing.ts";
import type { Commit, Landed, Read, TextAt } from "./landing.ts";
import { dailyOf } from "./report.ts";

/**
 * The dailies' part for the smells, `node packages/lint/bin/codeSmellsDaily.ts [--since <commit>]` (slice-023a): one JSON
 * object, what the list has at the head and what each landing since did to it, `--since` the commit the last daily read. A
 * finding, never the day's failure: it exits 2 only where git or today's list couldn't be read. It reads the lists as they
 * were landed and runs no lint, so it can't tell a count that's off from its list: that's `pnpm check`'s.
 */

export const DAILY_USAGE = shownWords(
  "usage: node packages/lint/bin/codeSmellsDaily.ts [--since <commit>]",
);

/** What `git log` prints by LOG_ARGS. */
export const logTextSchema = defaultBranded("SmellsGitLog", z.string()).schema();
type LogText = Inferred<typeof logTextSchema>;

/** The first-parent line, newest first: each commit after a mark, its parents, then a file a line; a merge's by its first. */
export const LOG_ARGS: Argv = [
  "-c",
  "core.quotePath=false",
  "log",
  "--first-parent",
  "--diff-merges=first-parent",
  "--name-only",
  "--format=%x01%H %P",
];

export interface HistoryPorts {
  readonly head: () => Commit | null;
  /** The log from after `since`, or whole; null where git can't. */
  readonly logSince: (since: Commit | null) => LogText | null;
  readonly textAt: TextAt;
}

const landedIn = (log: LogText): readonly Landed[] =>
  log
    .split("\u0001")
    .slice(1)
    .map((each) => {
      const [commits = "", ...files] = each.split("\n");
      const [commit, before] = commits.trim().split(" ");
      return {
        commit: commitSchema.parse(commit),
        before: commitSchema.nullable().parse(before ?? null),
        changed: files.filter((file) => file !== "").map((file) => repoPathSchema.parse(file)),
      };
    });

/** Each landing since the list came, oldest first: from the newest back, stopping at the one that brought it. */
const readsIn = (landed: readonly Landed[], textAt: TextAt): readonly Read[] => {
  const reads: Read[] = [];
  for (const each of landed.filter((one) => changesCounts(one))) {
    const read = landingRead(each, textAt);
    if (read === null) break;
    reads.unshift(read);
  }
  return reads;
};

const askedSchema = z.union([
  z.tuple([]).transform(() => null),
  z.tuple([z.literal("--since"), commitSchema]).transform(([, since]) => since),
]);

/** What the part says, and its exit: it judges nothing, so it has no counts. */
type Answer = Pick<CheckReport, "exit" | "lines">;

const cannot = (why: ShownWords): Answer => ({ exit: 2, lines: [shownWords(`✗ ${why}`)] });

export const codeSmellsDaily = (argv: Argv, { head, logSince, textAt }: HistoryPorts): Answer => {
  const asked = askedSchema.safeParse(argv);
  if (!asked.success) return { exit: 1, lines: [DAILY_USAGE] };
  const commit = head();
  const log = logSince(asked.data);
  if (commit === null || log === null)
    return cannot(shownWords("git couldn't read main's history"));
  const list = readJson((path) => textAt(commit, path), LIST_FILE, codeSmellsListSchema);
  if (list.kind === "unusable") return cannot(list.why);
  const reads = readsIn(landedIn(log), textAt);
  const daily = dailyOf({ commit, since: asked.data, list: list.value, reads });
  return { exit: 0, lines: [shownWords(JSON.stringify(daily))] };
};
