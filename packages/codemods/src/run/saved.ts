import type { RepoPath } from "dalbo-limits";
import type { Project } from "ts-morph";
import type { CodemodAround, CodemodRefused } from "#src/codemod.contract.ts";
import { cantAsk } from "./cantAsk.ts";

/** Saves what's changed and has it formatted, where git has every file as it was; or says which it hasn't. */
export const saved = async (
  project: Project,
  files: readonly RepoPath[],
  { notCommitted, format }: CodemodAround,
): Promise<CodemodRefused | null> => {
  const uncommitted = await notCommitted(files);
  if (uncommitted.is === "failed") return cantAsk(uncommitted);
  if (uncommitted.answer.length > 0) return { refused: "not-committed", files: uncommitted.answer };
  await project.save();
  await format(files);
  return null;
};
