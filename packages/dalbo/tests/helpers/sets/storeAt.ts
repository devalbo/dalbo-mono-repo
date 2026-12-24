import { join } from "node:path";
import { type FilePath, filePathSchema } from "dalbo-facts";

/** Where a workspace's store is: in a file with no test runner in it, for the stand-ins a scenario runs as programs. */
export const storeOf = (workspace: FilePath): FilePath =>
  filePathSchema.parse(join(workspace, "store"));
