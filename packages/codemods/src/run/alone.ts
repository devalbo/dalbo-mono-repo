import { randomUUID } from "node:crypto";
import { type link, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { type Pid, pidSchema } from "dalbo-facts";
import { type FolderPath, folderPathSchema, repoPathSchema } from "dalbo-limits";
import { z } from "zod";
import type { AnotherRunning, MovingAround } from "#src/moving.contract.ts";

/** One `move` or `rename` at a time in a checkout, by a note with its process's number (slice-064b, Design 11). */

/** In a place git ignores, and that's there wherever a codemod can run. */
const NOTE = repoPathSchema.parse("node_modules/.codemod-running");

const THERE = z.object({ code: z.literal("EEXIST") });
const GONE = z.object({ code: z.literal("ENOENT") });
const NO_PROCESS = z.object({ code: z.literal("ESRCH") });

/** How a file is linked to another name: Node's own `link`. */
type Links = typeof link;

/** Whether the note was made: written whole beside its name and then linked there, so nobody reads half of one. */
const isMade = async (note: FolderPath, links: Links): Promise<boolean> => {
  const made = `${note}.${randomUUID()}`;
  await mkdir(dirname(note), { recursive: true });
  await writeFile(made, String(process.pid));
  try {
    await links(made, note);
    return true;
  } catch (error) {
    if (!THERE.safeParse(error).success) throw error;
    return false;
  } finally {
    await rm(made);
  }
};

/** One we may not signal is there too. */
const isProcess = (pid: Pid): boolean => {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return !NO_PROCESS.safeParse(error).success;
  }
};

/** Whether the note's process is still there. Where the note's gone since, it was a moment ago. */
const isRunning = async (note: FolderPath): Promise<boolean> => {
  try {
    const text = await readFile(note, "utf8");
    const pid = pidSchema.safeParse(Number(text));
    return pid.success && isProcess(pid.data);
  } catch (error) {
    if (!GONE.safeParse(error).success) throw error;
    return true;
  }
};

export const aloneIn = (root: FolderPath, links: Links): MovingAround["alone"] => {
  const note = folderPathSchema.parse(join(root, NOTE));
  return async <R>(run: () => Promise<R>): Promise<R | AnotherRunning> => {
    const isOurs = await isMade(note, links);
    if (!isOurs) {
      const running = await isRunning(note);
      return { refused: "another-is-running", note: NOTE, running };
    }
    try {
      return await run();
    } finally {
      await rm(note);
    }
  };
};
