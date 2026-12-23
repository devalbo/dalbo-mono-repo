import { posix } from "node:path";
import { type Files } from "../../src/adapters/ports.ts";
import { filePathSchema, fileTextSchema } from "../../src/facts/basics/paths.ts";

/** `at` made absolute, each of `links` (a link's path to where it points) followed. */
const followed = (at: string, links: Readonly<Record<string, string>>): string =>
  Object.entries(links).reduce(
    (path, [link, to]) =>
      path === link || path.startsWith(`${link}/`) ? to + path.slice(link.length) : path,
    posix.resolve(at),
  );

/** A file that isn't there, as Node says it. */
const gone = (at: string): Error => Object.assign(new Error(`ENOENT: ${at}`), { code: "ENOENT" });

/** Renaming and removing, over the same map (slice-013a's pending file). */
const changesOver = (files: Map<string, string>): Pick<Files, "rename" | "remove"> => ({
  rename: (from, to) => {
    const text = files.get(from);
    if (text === undefined) return Promise.reject(gone(from));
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
      ? Promise.reject(gone(at))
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
  ...changesOver(files),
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
