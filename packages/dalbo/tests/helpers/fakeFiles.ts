import { posix } from "node:path";
import { type Files, filePathSchema, fileTextSchema } from "../../src/adapters/ports.ts";

/** `at` made absolute, each of `links` (a link's path to where it points) followed. */
const followed = (at: string, links: Readonly<Record<string, string>>): string =>
  Object.entries(links).reduce(
    (path, [link, to]) =>
      path === link || path.startsWith(`${link}/`) ? to + path.slice(link.length) : path,
    posix.resolve(at),
  );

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
  writeBytes: (at, written) => {
    if (files.has(at) || bytes.has(at)) {
      return Promise.reject(new Error(`EEXIST: file already exists, open '${at}'`));
    }
    bytes.set(at, written);
    return Promise.resolve();
  },
});
