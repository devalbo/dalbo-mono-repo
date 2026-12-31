import { mkdir, rename, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { type FolderPath, type RepoPath, repoPathSchema } from "dalbo-limits";
import type { Among } from "#src/move/among.ts";
import type { Changes } from "#src/move/changes.ts";
import type { Moved } from "#src/move/plan/moved.ts";
import type { CodemodRefused } from "#src/codemod.contract.ts";
import type { MovingAround } from "#src/moving.contract.ts";
import type { Text } from "#src/sweeps/code.ts";
import { isThere, isUnder } from "#src/workspace/project.ts";
import { cantAsk } from "./cantAsk.ts";

/** What a move saves: each file at its new place, and each that's rewritten (slice-064b, Design 11). */

const movedOne = async (root: FolderPath, from: RepoPath, to: RepoPath): Promise<void> => {
  await mkdir(dirname(join(root, to)), { recursive: true });
  await rename(join(root, from), join(root, to));
};

const writeOne = async (root: FolderPath, file: RepoPath, text: Text): Promise<void> => {
  await mkdir(dirname(join(root, file)), { recursive: true });
  await writeFile(join(root, file), text);
};

const beside = (to: RepoPath): RepoPath => repoPathSchema.parse(`${to}.moving`);

/** Every file to its new place. One whose place another is leaving waits beside it till that one's gone, so that nothing's written over. */
const movedAll = async (root: FolderPath, moved: Moved): Promise<void> => {
  const waiting = [...moved].filter(([, to]) => moved.has(to));
  await Promise.all(waiting.map(([from, to]) => movedOne(root, from, beside(to))));
  const straight = [...moved].filter(([, to]) => !moved.has(to));
  await Promise.all(straight.map(([from, to]) => movedOne(root, from, to)));
  await Promise.all(waiting.map(([, to]) => movedOne(root, beside(to), to)));
};

/** Every file that git has to have as it was: each that's moved or written over, and each that's gone already from what's moving, since half of that was moved before. A text for a file that isn't there yet makes it, so git isn't asked of that. */
const touchedBy = (
  { root, moves, moved, gone }: Among,
  texts: Changes["texts"],
): readonly RepoPath[] => {
  const written = [...texts.keys()].filter((file) => isThere(root, file));
  const missing = gone.filter((file) => moves.some(({ from }) => isUnder(file, from)));
  return [...new Set([...moved.keys(), ...written, ...missing])];
};

/** Saves them all and has what's rewritten formatted, where git has every file as it was; or says which it hasn't. */
export const savedMove = async (
  among: Among,
  { texts }: Changes,
  { root, notCommitted, format }: MovingAround,
): Promise<CodemodRefused | null> => {
  const { moved } = among;
  const uncommitted = await notCommitted(touchedBy(among, texts));
  if (uncommitted.is === "failed") return cantAsk(uncommitted);
  if (uncommitted.answer.length > 0) return { refused: "not-committed", files: uncommitted.answer };
  await movedAll(root, moved);
  const written = [...texts].map(([file, text]) => ({ file: moved.get(file) ?? file, text }));
  await Promise.all(written.map(({ file, text }) => writeOne(root, file, text)));
  await format(written.map(({ file }) => file));
  return null;
};
