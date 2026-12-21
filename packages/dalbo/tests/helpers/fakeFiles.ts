import { posix } from "node:path";
import { type Files, filePathSchema, fileTextSchema } from "../../src/adapters/ports.ts";

/** `at` made absolute, each of `links` (a link's path to where it points) followed. */
const followed = (at: string, links: Readonly<Record<string, string>>): string =>
  Object.entries(links).reduce(
    (path, [link, to]) =>
      path === link || path.startsWith(`${link}/`) ? to + path.slice(link.length) : path,
    posix.resolve(at),
  );

/** Appending, renaming and removing, over the same map (slice-013a's pending file). */
const changesOver = (
  files: Map<string, string>,
  readOnly: readonly string[],
): Pick<Files, "appendText" | "rename" | "remove"> => ({
  appendText: (at, text) => {
    if (readOnly.some((folder) => at.startsWith(`${folder}/`))) {
      return Promise.reject(new Error(`EACCES: permission denied, open '${at}'`));
    }
    files.set(at, (files.get(at) ?? "") + text);
    return Promise.resolve();
  },
  rename: (from, to) => {
    const text = files.get(from);
    if (text === undefined) return Promise.reject(new Error(`ENOENT: ${from}`));
    files.delete(from);
    files.set(to, text);
    return Promise.resolve();
  },
  remove: (at) => {
    files.delete(at);
    return Promise.resolve();
  },
});

/**
 * A filesystem held in maps of path → text, and path → bytes for what's written as bytes; a folder
 * exists when it holds a file.
 */
export const filesOver = (
  files: Map<string, string>,
  readOnly: readonly string[] = [],
  links: Readonly<Record<string, string>> = {},
  bytes: Map<string, Uint8Array> = new Map(),
): Files => ({
  realPath: (at) => Promise.resolve(filePathSchema.parse(followed(at, links))),
  readText: (at) => {
    const text = files.get(at);
    return text === undefined
      ? Promise.reject(new Error(`ENOENT: ${at}`))
      : Promise.resolve(fileTextSchema.parse(text));
  },
  readBytes: (at) => {
    const held = bytes.get(at);
    return held === undefined ? Promise.reject(new Error(`ENOENT: ${at}`)) : Promise.resolve(held);
  },
  exists: (at) =>
    Promise.resolve(
      [...files.keys(), ...bytes.keys()].some((file) => file === at || file.startsWith(`${at}/`)),
    ),
  writeText: (at, text) => {
    if (readOnly.some((folder) => at.startsWith(`${folder}/`))) {
      return Promise.reject(new Error(`EACCES: permission denied, open '${at}'`));
    }
    files.set(at, text);
    return Promise.resolve();
  },
  ...changesOver(files, readOnly),
  // as `readdir`: each file in the folder, and each folder in it once
  list: (folder) =>
    Promise.resolve(
      [
        ...new Set(
          [...files.keys(), ...bytes.keys()]
            .filter((file) => file.startsWith(`${folder}/`))
            .map((file) => `${folder}/${file.slice(folder.length + 1).split("/")[0] ?? ""}`),
        ),
      ].map((file) => filePathSchema.parse(file)),
    ),
  isFolder: (at) =>
    Promise.resolve([...files.keys(), ...bytes.keys()].some((file) => file.startsWith(`${at}/`))),
  writeBytes: (at, written) => {
    if (files.has(at) || bytes.has(at)) {
      return Promise.reject(new Error(`EEXIST: file already exists, open '${at}'`));
    }
    bytes.set(at, written);
    return Promise.resolve();
  },
});
