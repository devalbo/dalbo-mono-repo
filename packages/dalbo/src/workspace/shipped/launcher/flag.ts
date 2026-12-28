import type { FileText } from "dalbo-facts";
import type { BuiltFor, OnFor } from "#src/workspace/shipped/builtHere.contract.ts";
import { known } from "./fits.ts";

/**
 * Who the built dalbo is switched on for, read with nothing loaded (slice-045d, Design 11): the launcher asks this before an install. `pnpm dalbo:use` alone
 * writes it, so it's read as that writes it, and anything else is nobody. A test holds this to `builtForSchema` and `agentSchema`.
 */

/** The file's words where it's on for some: what's in the brackets. */
const THESE = /(?<=^\{"is":"these","agents":\[")[^\]]+(?="\]\}\n?$)/u;

/** Those named, where every one is an agent's name; null where one isn't, or none is named. */
export const theseIn = (words: readonly unknown[]): BuiltFor | null => {
  const agents = words.flatMap((word) => known("agent", word));
  return agents.length > 0 && agents.length === words.length ? { is: "these", agents } : null;
};

/** `built-for.json`, read. Null, which is nobody, for no file and for whatever isn't as it's written. */
export const builtForIn = (text: FileText | null): BuiltFor | null => {
  if (text === null) return null;
  if (/^\{"is":"everyone"\}\n?$/u.test(text)) return { is: "everyone" };
  return theseIn((THESE.exec(text) ?? []).flatMap((names) => names.split('","')));
};

export const onFor: OnFor = (builtFor, runner) => {
  if (builtFor === null) return false;
  return builtFor.is === "everyone" || (runner !== null && builtFor.agents.includes(runner));
};
