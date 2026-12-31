import {
  access,
  mkdir,
  readdir,
  readFile,
  realpath,
  rename,
  rm,
  stat,
  writeFile,
} from "node:fs/promises";
import { dirname, join, resolve as absolute } from "node:path";
import { filePathSchema, fileTextSchema } from "dalbo-facts";
import type { Files } from "#src/adapters/filesPort.ts";

/** Files as dalbo reads and writes them, on Node. */
export const nodeFiles: Files = {
  readText: async (path) => {
    const contents = await readFile(path, "utf8");
    return fileTextSchema.parse(contents);
  },
  readBytes: async (path) => {
    const contents = await readFile(path);
    return new Uint8Array(contents);
  },
  exists: (path) =>
    access(path).then(
      () => true,
      () => false,
    ),
  writeText: async (path, text) => {
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, text, "utf8");
  },
  writeBytes: async (path, bytes) => {
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, bytes, { flag: "wx" });
  },
  realPath: (path) =>
    realpath(path).then(
      (real) => filePathSchema.parse(real),
      () => filePathSchema.parse(absolute(path)),
    ),
  rename: (from, to) => rename(from, to),
  remove: (path) => rm(path, { force: true }),
  list: (folder) =>
    readdir(folder).then(
      (names) => names.map((name) => filePathSchema.parse(join(folder, name))),
      () => [],
    ),
  isFolder: (path) =>
    stat(path).then(
      (found) => found.isDirectory(),
      () => false,
    ),
};
