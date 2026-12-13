import { type Files, fileTextSchema } from "../../src/adapters/ports.ts";

/** A filesystem held in a map of path → text; a folder exists when it holds a file. */
export const filesOver = (files: Map<string, string>, readOnly: readonly string[] = []): Files => ({
  readText: (at) => {
    const text = files.get(at);
    return text === undefined
      ? Promise.reject(new Error(`ENOENT: ${at}`))
      : Promise.resolve(fileTextSchema.parse(text));
  },
  exists: (at) =>
    Promise.resolve(files.has(at) || [...files.keys()].some((file) => file.startsWith(`${at}/`))),
  writeText: (at, text) => {
    if (readOnly.some((folder) => at.startsWith(`${folder}/`))) {
      return Promise.reject(new Error(`EACCES: permission denied, open '${at}'`));
    }
    files.set(at, text);
    return Promise.resolve();
  },
});
