import type { FilePath } from "dalbo-facts";
import { type Helper, startedIn } from "dalbo-facts/shared-test";

/** A second process writing rows to `file`'s table `t` without pause; its counts in `counts`. */
export const writingStore = (file: FilePath, counts: FilePath): Promise<Helper> =>
  startedIn(import.meta.dirname, "writeLoop.ts", [file, counts]);
