import type { Inferred } from "dalbo-brands";
import { type FileText, fileTextSchema } from "dalbo-facts";
import { type CheckTold, checkToldSchema, type exitedSchema } from "./dalboCheck.contract.ts";

/** What the program tells, read from its file while it runs (slice-003a4, Design 2). */

export type Exited = Inferred<typeof exitedSchema>;

/** A line it told; null for one dalbo can't read. */
export type ToldRead = CheckTold | null;

const toldRead = (line: FileText): ToldRead => {
  try {
    return checkToldSchema.parse(JSON.parse(line));
  } catch {
    return null;
  }
};

/** Each line the file has. While the program runs, its last may be half written, so it's left till there's an end to it. */
const linesIn = (text: FileText, isOver: ReturnType<typeof Boolean>): readonly FileText[] => {
  const lines = text.split("\n");
  return (isOver ? lines : lines.slice(0, -1))
    .filter((line) => line !== "")
    .map((line) => fileTextSchema.parse(line));
};

/** All that a program told, once it's over. */
export const toldWhole = (text: FileText): readonly ToldRead[] =>
  linesIn(text, true).map((line) => toldRead(line));

/** A program that's running. */
export interface ProgramRun {
  readonly ends: Promise<Exited>;
  /** The file it tells in, as it is now: nothing where it hasn't made it. */
  readonly readTold: () => Promise<FileText>;
  /** Till the next look at the file. */
  readonly waits: () => Promise<void>;
}

/** Gives each line to `told`, in order and one at a time, till the program has ended and all it told is given; then its exit. */
export const followed = async (
  { ends, readTold, waits }: ProgramRun,
  told: (line: ToldRead) => Promise<void>,
): Promise<Exited> => {
  const so = { given: 0, isOver: false };
  while (!so.isOver) {
    const isOver = await Promise.race([ends.then(() => true), waits().then(() => false)]);
    const text = await readTold();
    const lines = linesIn(text, isOver);
    for (const line of lines.slice(so.given)) await told(toldRead(line));
    so.given = Math.max(so.given, lines.length);
    so.isOver = isOver;
  }
  return ends;
};
