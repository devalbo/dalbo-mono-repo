import { shownWords } from "dalbo-brands";
import type { ShownWords } from "dalbo-brands";
import { commitSchema, type FilePath, filePathSchema } from "dalbo-facts";
import {
  type CheckReport,
  fileTextSchema,
  readJson,
  type RepoPath,
  repoPathSchema,
} from "dalbo-limits";
import type { AnswerAt, History, Step, WorkingFolder } from "dalbo-version-control";
import { z } from "zod";
import type { Argv } from "#src/codeSmells/asked.ts";
import { LIST_FILE } from "#src/codeSmells/check.ts";
import { codeSmellsListSchema } from "#src/codeSmells/codeSmells.contract.ts";
import { whyNot } from "#src/repo/whyNot.ts";
import { changesCounts, landingRead, readOf } from "./landing.ts";
import type { Commit, Landed, Read, TextAt } from "./landing.ts";
import { dailyOf } from "./report.ts";

/**
 * The dailies' part for the smells, `node packages/lint/bin/codeSmellsDaily.ts [--since <commit>]` (slice-023a): one JSON
 * object, what the list has at the head and what each landing since did to it, `--since` the commit the last daily read. A
 * finding, never the day's failure: it exits 2 only where the history or today's list couldn't be read. It reads the lists as they
 * were landed and runs no lint, so it can't tell a count that's off from its list: that's `pnpm check`'s.
 */

export const DAILY_USAGE = shownWords(
  "usage: node packages/lint/bin/codeSmellsDaily.ts [--since <commit>]",
);

/** What it asks of version control, and no more. */
export type AsksDaily = Pick<WorkingFolder, "at"> & Pick<History, "steps" | "textsAt">;

const ROOT = filePathSchema.parse(".");

const landedBy = ({ commit, parents: [before], files }: Step): Landed => ({
  commit,
  before: before ?? null,
  changed: files.map((file) => repoPathSchema.parse(file)),
});

const keyOf = (commit: Commit, file: FilePath | RepoPath) => shownWords(`${commit}:${file}`);
type Texts = ReadonlyMap<ReturnType<typeof keyOf>, ReturnType<TextAt>>;
/** Files as they were at a commit, all by one question; none at no commit. */
const textsOf = async (
  asks: AsksDaily,
  commit: Commit | null,
  files: readonly FilePath[],
): Promise<AnswerAt<Texts>> => {
  if (commit === null) return { is: "answered", answer: new Map() };
  const texts = await asks.textsAt(ROOT, commit, files);
  if (texts.is !== "answered") return texts;
  const each = files.map((file, at): readonly [ReturnType<typeof keyOf>, ReturnType<TextAt>] => [
    keyOf(commit, file),
    fileTextSchema.nullable().parse(texts.answer[at] ?? null),
  ]);
  return { is: "answered", answer: new Map(each) };
};
const textIn = (texts: Texts, key: ReturnType<typeof keyOf>) => texts.get(key) ?? null;
const foundIn =
  (texts: Texts): TextAt =>
  (commit, path) =>
    textIn(texts, keyOf(commit, path));
/** What a landing is told by, its side and the one before it. */
const textAtFor = async (asks: AsksDaily, landed: Landed): Promise<AnswerAt<TextAt>> => {
  const files = readOf(landed).map((file) => filePathSchema.parse(file));
  const [was, is] = await Promise.all([
    textsOf(asks, landed.before, files),
    textsOf(asks, landed.commit, files),
  ]);
  if (was.is !== "answered") return was;
  if (is.is !== "answered") return is;
  return { is: "answered", answer: foundIn(new Map([...was.answer, ...is.answer])) };
};

/** Each landing since the list came, oldest first: from the newest back, stopping at the one that brought it, so none older is asked for. */
const readsIn = async (
  asks: AsksDaily,
  landed: readonly Landed[],
): Promise<AnswerAt<readonly Read[]>> => {
  const reads: Read[] = [];
  for (const each of landed.filter((one) => changesCounts(one))) {
    const textAt = await textAtFor(asks, each);
    if (textAt.is !== "answered") return textAt;
    const read = landingRead(each, textAt.answer);
    if (read === null) break;
    reads.unshift(read);
  }
  return { is: "answered", answer: reads };
};

const askedSchema = z.union([
  z.tuple([]).transform(() => null),
  z.tuple([z.literal("--since"), commitSchema]).transform(([, since]) => since),
]);

/** What the part says, and its exit: it judges nothing, so it has no counts. */
type Answer = Pick<CheckReport, "exit" | "lines">;

const cannot = (why: ShownWords): Answer => ({ exit: 2, lines: [shownWords(`✗ ${why}`)] });

const unread = (came: Parameters<typeof whyNot>[0]): Answer =>
  cannot(shownWords(`main's history couldn't be read: ${whyNot(came)}`));

const reported = async (asks: AsksDaily, since: Commit | null): Promise<Answer> => {
  const commit = await asks.at(ROOT);
  if (commit.is === "failed") return unread(commit);
  const steps = await asks.steps(ROOT, since);
  if (steps.is === "failed") return unread(steps);
  const texts = await textsOf(asks, commit.answer, [filePathSchema.parse(LIST_FILE)]);
  if (texts.is !== "answered") return unread(texts);
  const textNow = foundIn(texts.answer);
  const list = readJson((path) => textNow(commit.answer, path), LIST_FILE, codeSmellsListSchema);
  if (list.kind === "unusable") return cannot(list.why);
  const reads = await readsIn(
    asks,
    steps.answer.map((step) => landedBy(step)),
  );
  if (reads.is !== "answered") return unread(reads);
  const daily = dailyOf({ commit: commit.answer, since, list: list.value, reads: reads.answer });
  return { exit: 0, lines: [shownWords(JSON.stringify(daily))] };
};

export const codeSmellsDaily = async (argv: Argv, asks: AsksDaily): Promise<Answer> => {
  const asked = askedSchema.safeParse(argv);
  if (!asked.success) return { exit: 1, lines: [DAILY_USAGE] };
  const answer = await reported(asks, asked.data);
  return answer;
};
