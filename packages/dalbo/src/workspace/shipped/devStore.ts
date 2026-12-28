import { shownWords } from "dalbo-brands";
import type { FilePath } from "dalbo-facts";
import { DEV_NAMED_BY, DEV_SETS_ASIDE, type DevLine } from "./builtHere.contract.ts";

/** `pnpm dalbo:dev`'s store, and what it says of it (slice-045d, Design 10). */

export const devLine: DevLine = (store) =>
  shownWords(`dev: this folder's source, on its own store, ${store}`);

/** The shell's variables with every one that names a store set aside, and the dev store named. */
export const devEnv = (
  shell: Readonly<NodeJS.ProcessEnv>,
  store: FilePath,
): Readonly<NodeJS.ProcessEnv> => {
  const aside = new Set<keyof NodeJS.ProcessEnv>(DEV_SETS_ASIDE);
  return {
    ...Object.fromEntries(Object.entries(shell).filter(([name]) => !aside.has(name))),
    [DEV_NAMED_BY]: store,
  };
};
