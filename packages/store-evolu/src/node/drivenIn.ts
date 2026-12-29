import type { CreateSqliteDriver } from "@evolu/common";
import type { FilePath, RelayFolder } from "dalbo-facts";
import type { EvoluFolder } from "./files.ts";

/**
 * `driver`, keeping its databases in `folder`. Evolu's for Node opens `<name>.db` in the working directory, and works out that whole
 * path before it first waits: so the directory is changed for that call alone, and put back before anything else runs. Changed for
 * longer, two stores opening at once each opened files in the other's (slice-033d2).
 */
export const drivenIn =
  (folder: EvoluFolder | FilePath | RelayFolder, driver: CreateSqliteDriver): CreateSqliteDriver =>
  (name, options) =>
  (run) => {
    const previous = process.cwd();
    process.chdir(folder);
    try {
      return driver(name, options)(run);
    } finally {
      process.chdir(previous);
    }
  };
