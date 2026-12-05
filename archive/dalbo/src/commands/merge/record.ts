import { join } from "node:path";
import type { Context } from "../../adapters/ports.ts";
import type { CacheFigures } from "../history.ts";

/** The branch merges land on. */
export const MAIN = "main";
/** Where a built merge waits: outside branches and tags, so nothing pushes it. */
export const CANDIDATE_REF = "refs/merge/candidate";
/** The record commit's subject; only a candidate that passed its check gets one. */
export const RECORD_SUBJECT = "record merge onto ";
export const RECORD_PATH = "docs/merge-record.md";

const RECORD_HEADER = `# Merge record

Each merge into \`main\`, built and checked by \`dalbo candidate\` and landed by \`dalbo land\`: what it
merged, how long its check took, and how much of that check moon's cache answered (tasks from the
cache of all the check ran, and the time the cached checks would have taken). A row can't name its own
merge (the row is part of it), so it names the \`main\` it went onto.

| Onto | Branches (tip) | Check | Cache | When |
| --- | --- | --- | --- | --- |
`;

export interface BranchTip {
  readonly branch: string;
  readonly tip: string;
}

export interface MergeRow {
  readonly onto: string;
  readonly tips: readonly BranchTip[];
  readonly checkMs: number;
  /** Undefined when moon's report couldn't be read: the column says so rather than guessing. */
  readonly cache: CacheFigures | undefined;
  readonly at: number;
}

export const short = (commit: string): string => commit.slice(0, 7);

export const duration = (ms: number): string => {
  const seconds = Math.round(ms / 1000);
  return seconds < 60
    ? `${String(seconds)}s`
    : `${String(Math.floor(seconds / 60))}m ${String(seconds % 60)}s`;
};

/** `, saved 37s`, or nothing when nothing was cached or the saving couldn't be counted. */
export const savedText = (cached: number, savedMs: number | null): string =>
  cached === 0 || savedMs === null ? "" : `, saved ${duration(savedMs)}`;

/** `34/36, saved 37s`: tasks from the cache of all, and the time the cache saved. */
export const cacheCell = (cache?: CacheFigures): string => {
  if (cache === undefined) {
    return "unknown";
  }
  const saved = savedText(cache.cached, cache.savedMs);
  return `${String(cache.cached)}/${String(cache.tasks)}${saved}`;
};

export const recordRow = (row: MergeRow): string => {
  const branches = row.tips.map((t) => `${t.branch} (${short(t.tip)})`).join(", ");
  const when = new Date(row.at).toISOString().slice(0, 10);
  return `| ${short(row.onto)} | ${branches} | ${duration(row.checkMs)} | ${cacheCell(row.cache)} | ${when} |\n`;
};

/**
 * Adds the merge's row to the record in the merge worktree and commits it on top of the merge, so
 * the merge commit stays exactly the tree that was checked. Hands back the record commit.
 */
export const writeRecord = async (ctx: Context, folder: string, row: MergeRow): Promise<string> => {
  const path = join(folder, RECORD_PATH);
  const before = (await ctx.files.exists(path)) ? await ctx.files.readText(path) : RECORD_HEADER;
  const separator = before.endsWith("\n") ? "" : "\n";
  await ctx.files.writeText(path, `${before}${separator}${recordRow(row)}`);
  return ctx.git.commitPath(folder, RECORD_PATH, `${RECORD_SUBJECT}${short(row.onto)}`);
};
