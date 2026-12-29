import { constants, cpSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { type FilePath, filePathSchema } from "dalbo-facts";
import { tempFolder } from "dalbo-vitest-preset";
import { storeOf } from "#tests/helpers/realDalbo.ts";

/** The whole workspace copied, and its config made to name the copy's JSON store, or every copy would write to the first one's. */
export const copyOf = (from: FilePath): FilePath => {
  const folder = filePathSchema.parse(join(tempFolder("dalbo-stress-"), "workspace"));
  // By reference where the disk can: STRESS-06's store is some hundred megabytes, copied each try.
  cpSync(from, folder, { recursive: true, mode: constants.COPYFILE_FICLONE });
  const config = join(storeOf(folder), "dalbo-store.json");
  writeFileSync(config, readFileSync(config, "utf8").replaceAll(from, folder));
  return folder;
};
