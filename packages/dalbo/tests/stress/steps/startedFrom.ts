import type { FilePath } from "dalbo-facts";
import { rootOf } from "#tests/helpers/jsonStoreHeld.ts";
import { freshWorkspace } from "#tests/helpers/realDalbo.ts";
import { NO_RELAY } from "dalbo-facts/shared-test";
import type { StressRow } from "#tests/stress/judging/daily.contract.ts";
import { done, type Typed } from "#tests/stress/trying/oneTry.ts";
import { atTheGate } from "./setBy.ts";

/** The store every try of a case is a copy of (slice-031e). */

type StoreSet = StressRow["storeSet"];
export const WITH_JSON = new Set<StoreSet>(["jsonl-fs", "all-together"]);
export const WITH_EVOLU = new Set<StoreSet>(["evolu", "all-together"]);

/** Made by dalbo's own commands, each of which has to do what it says; `fill`, null for none, once there is a store and before `commands`. */
export const storeMade = async (
  set: StoreSet,
  commands: readonly Typed[],
  fill: ((folder: FilePath) => Promise<void>) | null,
): Promise<FilePath> => {
  const folder = await freshWorkspace();
  const root = WITH_JSON.has(set) ? ["--root", rootOf(folder)] : [];
  const store = set === "all-together" ? "trio" : set;
  const init = ["init", "--store", store, ...root, "--author", "devalbo"];
  await atTheGate(1, async () => {
    await done(folder, init, null);
    await fill?.(folder);
    for (const args of commands) await done(folder, args, NO_RELAY);
  });
  return folder;
};
