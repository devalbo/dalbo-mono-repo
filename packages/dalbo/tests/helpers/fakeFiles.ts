import { posix } from "node:path";
import { type Files } from "#src/adapters/ports.ts";
import { type FilePath, filePathSchema, fileTextSchema } from "dalbo-facts";
import type { z } from "zod";

/** A path, and a file's text, as a test writes them: each parsed as it's given out. */
type PathGiven = z.input<typeof filePathSchema>;
type TextGiven = z.input<typeof fileTextSchema>;
type TextsHeld = Map<PathGiven, TextGiven>;
type BytesHeld = Map<PathGiven, Uint8Array>;
/** Each link's path, to where it points. */
type Links = Readonly<Record<PathGiven, PathGiven>>;

/** `at` made absolute, each of `links` (a link's path to where it points) followed. */
const followed = (at: FilePath, links: Links): FilePath =>
  filePathSchema.parse(
    Object.entries(links).reduce(
      (path, [link, to]) =>
        path === link || path.startsWith(`${link}/`) ? to + path.slice(link.length) : path,
      posix.resolve(at),
    ),
  );

/** A file that isn't there, as Node says it. */
const gone = (at: FilePath): Error => Object.assign(new Error(`ENOENT: ${at}`), { code: "ENOENT" });

/** Renaming and removing, over the same map (slice-013a's pending file). */
const changesOver = (files: TextsHeld): Pick<Files, "rename" | "remove"> => ({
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

/** Reading, over the same maps: what's there, and what a folder holds. */
const readsOver = (
  files: TextsHeld,
  bytes: BytesHeld,
): Pick<Files, "readText" | "readBytes" | "exists" | "list" | "isFolder"> => {
  const every = () => [...files.keys(), ...bytes.keys()];
  return {
    readText: (at) => {
      const text = files.get(at);
      return text === undefined
        ? Promise.reject(gone(at))
        : Promise.resolve(fileTextSchema.parse(text));
    },
    readBytes: (at) => {
      const held = bytes.get(at);
      return held === undefined
        ? Promise.reject(new Error(`ENOENT: ${at}`))
        : Promise.resolve(held);
    },
    exists: (at) =>
      Promise.resolve(every().some((file) => file === at || file.startsWith(`${at}/`))),
    // as `readdir`: each file in the folder, and each folder in it once
    list: (folder) =>
      Promise.resolve(
        [
          ...new Set(
            every()
              .filter((file) => file.startsWith(`${folder}/`))
              .map((file) => `${folder}/${file.slice(folder.length + 1).split("/")[0] ?? ""}`),
          ),
        ].map((file) => filePathSchema.parse(file)),
      ),
    isFolder: (at) => Promise.resolve(every().some((file) => file.startsWith(`${at}/`))),
  };
};

/** Writing, over the same maps: text anywhere but under `readOnly`, bytes only where nothing is. */
const writesOver = (
  files: TextsHeld,
  bytes: BytesHeld,
  readOnly: readonly PathGiven[],
): Pick<Files, "writeText" | "writeBytes"> => ({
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

/**
 * A filesystem held in maps of path → text, and path → bytes for what's written as bytes; a folder
 * exists when it holds a file.
 */
export const filesOver = (
  files: TextsHeld,
  readOnly: readonly PathGiven[] = [],
  links: Links = {},
  bytes: BytesHeld = new Map(),
): Files => ({
  realPath: (at) => Promise.resolve(followed(at, links)),
  ...readsOver(files, bytes),
  ...writesOver(files, bytes, readOnly),
  ...changesOver(files),
});
