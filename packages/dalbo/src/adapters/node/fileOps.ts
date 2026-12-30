import {
  appendFile,
  mkdir,
  open,
  readFile,
  readdir,
  rename,
  rm,
  truncate,
  writeFile,
} from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileTextSchema } from "dalbo-facts";
import { type FileOps, HALF_WRITTEN, type JsonPath, jsonPathSchema } from "dalbo-store-json";

/**
 * The JSON store's file operations on Node (slice-003a3, Design 11): `node:fs/promises`, each file
 * and its folder synced by `fsync`.
 */

/** Whether `error` is Node's "no such file". */
const isMissing = (error: unknown): boolean =>
  error instanceof Error && "code" in error && error.code === "ENOENT";

/** `path`'s handle synced and closed; nothing when it isn't there. */
const fsyncAt = async (path: JsonPath): Promise<void> => {
  const handle = await open(path, "r").catch((error: unknown) => {
    if (isMissing(error)) return null;
    throw error;
  });
  if (handle === null) return;
  try {
    await handle.sync();
  } finally {
    await handle.close();
  }
};

const madeFor = async (path: JsonPath): Promise<void> => {
  await mkdir(dirname(path), { recursive: true });
};

export const nodeFileOps: FileOps = {
  read: async (path) => {
    try {
      const contents = await readFile(path, "utf8");
      return fileTextSchema.parse(contents);
    } catch (error) {
      if (isMissing(error)) return null;
      throw error;
    }
  },
  append: async (path, text) => {
    await madeFor(path);
    await appendFile(path, text);
  },
  // Written beside it and renamed over it, so `path` is never seen half-written: a page read while
  // it's rewritten is the old one or the new (slice-003a3, Design 7), and a read-only folder refuses it.
  writeWhole: async (path, text) => {
    await madeFor(path);
    const writing = `${path}${HALF_WRITTEN}`;
    await writeFile(writing, text);
    await rename(writing, path);
  },
  cutTo: (path, length) => truncate(path, length),
  remove: (path) => rm(path, { force: true }),
  list: async (folder) => {
    try {
      const found = await readdir(folder, { recursive: true, withFileTypes: true });
      return found
        .filter((entry) => entry.isFile())
        .map((entry) => jsonPathSchema.parse(join(entry.parentPath, entry.name)));
    } catch (error) {
      if (isMissing(error)) return [];
      throw error;
    }
  },
  sync: async (path) => {
    await fsyncAt(path);
    await fsyncAt(jsonPathSchema.parse(dirname(path)));
  },
};
