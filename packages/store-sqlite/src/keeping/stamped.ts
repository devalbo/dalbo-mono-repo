import { statSync } from "node:fs";
import { defaultBranded, type Inferred } from "dalbo-brands";
import type { FilePath } from "dalbo-facts";
import { z } from "zod";

/** A store's file as it was looked at, its inode, size and time: another, and it moved. */
const fileStampSchema = defaultBranded("FileStamp", z.string().min(1)).schema();
type FileStamp = Inferred<typeof fileStampSchema>;

/** The file's stamp, or null for a file that's absent. */
export const stamp = (path: FilePath): FileStamp | null => {
  try {
    const at = statSync(path);
    return fileStampSchema.parse(`${String(at.ino)}:${String(at.size)}:${String(at.mtimeMs)}`);
  } catch {
    return null;
  }
};

/** Whether the file has something in it: one that's absent has nothing. */
export const isFilled = (path: FilePath): boolean => {
  try {
    return statSync(path).size > 0;
  } catch {
    return false;
  }
};
