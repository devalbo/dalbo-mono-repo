import { listHeldTo } from "dalbo-store-interface";
import type { MigrateTodoOf } from "./migrateTodo.contract.ts";

/**
 * What `facts migrate` does with SQLite's store: worked out from its list and its config's version alone, so each case is a row of a test
 * (slice-062, Designs 5 and 6). An old file put back is behind its config, so the config is put to it first; one that's past its config was
 * left by a run that stopped, and its old rows are in that run's backup.
 */
export const migrateTodoOf: MigrateTodoOf = (found, config, own) => {
  const configAt = own.findIndex(({ name, hash }) => name === config.name && hash === config.hash);
  if (configAt === -1) return { is: "config-unknown", version: config.name };
  const differs = listHeldTo(found, own);
  if (differs !== null && differs.is !== "older") return { is: "refused", differs };
  const missing = differs?.missing ?? [];
  const fileAt = own.length - missing.length - 1;
  if (missing.length === 0 && fileAt === configAt) return { is: "nothing" };
  return {
    is: "bring-up",
    configFirst: own.slice(0, configAt)[fileAt] ?? null,
    missing,
    rowsFrom: fileAt > configAt ? { backupAt: config } : "the-file",
  };
};
