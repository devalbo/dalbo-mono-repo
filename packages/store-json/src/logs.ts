import { counted, defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import {
  type FileText,
  fileTextSchema,
  parentOf,
  purposeSubsliceOf,
  canonicalJson,
  CANDIDATE_KINDS,
  RUN_KINDS,
  type SliceId,
  sliceIdSchema,
  timestampSchema,
  factTypeNameSchema,
} from "dalbo-facts";

/**
 * The JSON store's logs, pure (slice-003a3, Designs 2, 3 and 11): which log a row goes in, a row's
 * line, and a log's text read back to its rows, a torn last line cut and a bad line named.
 */

/** A log's path from the root's `store/`: `slices/slice-003a3/slice.log.jsonl`. */
export const logPathSchema = defaultBranded("LogPath", z.string().min(1)).schema();
export type LogPath = Inferred<typeof logPathSchema>;

/** What places a row in its log: its kind, its own time, and its slice when it has one. */
export const placedSchema = z.looseObject({
  type: factTypeNameSchema,
  atTime: timestampSchema,
  sliceId: sliceIdSchema.optional(),
});
export type Placed = Inferred<typeof placedSchema>;
type Kind = Placed["type"];

const isRun = (type: Kind): boolean => Object.hasOwn(RUN_KINDS, type);
const isCandidate = (type: Kind): boolean => Object.hasOwn(CANDIDATE_KINDS, type);

/**
 * The log a row goes in (Design 2, amended 2026-12-14): a slice's rows in its folder, a purpose
 * subslice's in its parent's; `agentAdded` in the agents' log; runs and candidates by day; every
 * other kind in its day's log. The day is the row's own time's, UTC, never the clock's (Design 11).
 */
/** The folder a slice's rows are in: a purpose subslice's are its slice's (Design 2, chosen 4). */
export const sliceFolderOf = (slice: SliceId): SliceId =>
  (purposeSubsliceOf(slice) === null ? null : parentOf(slice)) ?? slice;

export const logOf = (row: Placed): LogPath => {
  const day = row.atTime.slice(0, 10);
  if (row.sliceId !== undefined) {
    return logPathSchema.parse(`slices/${sliceFolderOf(row.sliceId)}/slice.log.jsonl`);
  }
  if (row.type === "agentAdded") return logPathSchema.parse("agents/agents.log.jsonl");
  if (isRun(row.type)) return logPathSchema.parse(`runs/${day}.log.jsonl`);
  if (isCandidate(row.type)) return logPathSchema.parse(`candidates/${day}.log.jsonl`);
  return logPathSchema.parse(`days/${day}.log.jsonl`);
};

/** A row's line: its canonical JSON, keys in RFC 8785's order, its type, id and author with it. */
export const lineOf = (row: object): FileText => fileTextSchema.parse(`${canonicalJson(row)}\n`);

const lineNumberSchema = counted("a line of a log, from 1", z.int().positive());
type LineNumber = Inferred<typeof lineNumberSchema>;
const byteCountSchema = counted("bytes of a log", z.int().nonnegative());
type ByteCount = Inferred<typeof byteCountSchema>;
/** Why a line isn't a row, in words. */
const whyBadSchema = defaultBranded("WhyBadLine", z.string().min(1)).schema();
type WhyBad = Inferred<typeof whyBadSchema>;
/** Text of a log: whole, or a line of it. */
type LogText = NonNullable<Parameters<TextEncoder["encode"]>[0]>;

/** A log read: each whole line parsed, a torn last line's bytes, and the first line not JSON. */
export interface LogRead {
  readonly rows: readonly { readonly line: LineNumber; readonly row: unknown }[];
  /** Its whole lines' bytes, to its last newline: where a write's undo cuts it back to. */
  readonly length: ByteCount;
  /** Bytes to the last newline, kept, and after it, dropped; null when the log ends whole. */
  readonly torn: { readonly keep: ByteCount; readonly dropped: ByteCount } | null;
  readonly bad: { readonly line: LineNumber; readonly why: WhyBad } | null;
}

const encoder = new TextEncoder();
const bytesOf = (text: LogText): ByteCount => encoder.encode(text).length;

/** A line parsed as JSON, or why it isn't. */
const parsed = (line: LogText): { readonly row: unknown } | { readonly why: WhyBad } => {
  try {
    const row: unknown = JSON.parse(line);
    return { row };
  } catch (error) {
    return { why: whyBadSchema.parse(`not JSON: ${String(error)}`) };
  }
};

/**
 * A log's text to its rows (Design 3): what follows the last newline is a torn line, stopped
 * mid-append, cut; a whole line that isn't JSON is named by its number, never dropped.
 */
export const readLog = (text: FileText): LogRead => {
  const end = text.lastIndexOf("\n");
  const last = text.slice(end + 1);
  const lines = end === -1 ? [] : text.slice(0, end).split("\n");
  const torn = last === "" ? null : { keep: bytesOf(text) - bytesOf(last), dropped: bytesOf(last) };
  const length = bytesOf(text) - bytesOf(last);
  const rows: { readonly line: LineNumber; readonly row: unknown }[] = [];
  for (const [index, line] of lines.entries()) {
    const read = parsed(line);
    if ("why" in read) return { rows, length, torn, bad: { line: index + 1, why: read.why } };
    rows.push({ line: index + 1, row: read.row });
  }
  return { rows, length, torn, bad: null };
};
