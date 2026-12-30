import { defaultBranded, shownWords } from "dalbo-brands";
import type { Inferred, ShownWords } from "dalbo-brands";
import { z } from "zod";
import { type FolderPath, type RepoPath, repoPathSchema } from "#src/report.ts";

/**
 * What the checks read through, so their judging is pure and the unit tests reach it (slice-017,
 * Design 3: "the core takes the paths listed, and `bin/` lists them through a runner"). `bin/`
 * gives Node's: the file system, and version control's list of files.
 */

/** What a file has in it. */
export const fileTextSchema = defaultBranded("CheckedFileText", z.string()).schema();
export type FileText = Inferred<typeof fileTextSchema>;

/** A file's text, by its path from the root; null when it isn't there. */
export type ReadText = (path: RepoPath) => FileText | null;

/** The files under the root version control keeps or would, each on disk, from the root; null when it can't say. */
export type ListPaths = () => Promise<readonly RepoPath[] | null>;

/** What a check reads through, at a root. */
export interface Ports {
  readonly readText: ReadText;
  readonly listPaths: ListPaths;
}

/** A JSON file read and checked: its value, or why it can't be used. */
export type JsonRead<T> =
  | { readonly kind: "read"; readonly value: T }
  | { readonly kind: "unusable"; readonly why: ShownWords };

/** `text` read as JSON and checked by `schema`; null where it isn't JSON. */
const checkedIn = <T>(text: FileText, schema: z.ZodType<T>): z.ZodSafeParseResult<T> | null => {
  try {
    return schema.safeParse(JSON.parse(text));
  } catch {
    return null;
  }
};

/** What a JSON file holds, read only: zod's own type of it is one that can be changed. */
export type JsonHeld =
  | Exclude<Json, readonly Json[] | Readonly<Record<JsonName, Json>>>
  | readonly JsonHeld[]
  | JsonObject;
type Json = z.core.util.JSONType;
type JsonName = z.input<z.ZodString>;
interface JsonObject {
  readonly [name: JsonName]: JsonHeld;
}

/** The JSON file at `path`, checked by `schema`. */
export const readJson = <T>(read: ReadText, path: RepoPath, schema: z.ZodType<T>): JsonRead<T> => {
  const text = read(path);
  if (text === null) return { kind: "unusable", why: shownWords(`${path}: not there`) };
  const checked = checkedIn(text, schema);
  if (checked === null) return { kind: "unusable", why: shownWords(`${path}: not JSON`) };
  return checked.success
    ? { kind: "read", value: checked.data }
    : {
        kind: "unusable",
        why: shownWords(
          `${path}: not as it should be: ${checked.error.issues.map(({ path: at, message }) => `${at.join(".") || "(top)"} ${message}`).join("; ")}`,
        ),
      };
};

/** A package's folder, and what a check reads of its package.json. */
interface ManifestRead<T> {
  readonly folder: RepoPath;
  readonly manifest: T;
}
/** Each package.json that could be read, and a refusal for each that couldn't. */
interface ManifestsRead<T> {
  readonly read: readonly ManifestRead<T>[];
  readonly unusable: readonly ShownWords[];
}

/** The package.json of each of `folders`, checked by `schema`. */
export const manifestsIn = <T>(
  folders: readonly RepoPath[],
  readText: ReadText,
  schema: z.ZodType<T>,
): ManifestsRead<T> => {
  const all = folders.map((folder) => ({
    folder,
    json: readJson(readText, repoPathSchema.parse(`${folder}/package.json`), schema),
  }));
  return {
    read: all.flatMap(({ folder, json }) =>
      json.kind === "read" ? [{ folder, manifest: json.value }] : [],
    ),
    unusable: all.flatMap(({ json }) =>
      json.kind === "read" ? [] : [shownWords(`✗ ${json.why}`)],
    ),
  };
};

/** The ports at a root: Node's in `bin/`, a test's own in the unit tests. */
export type PortsAt = (root: FolderPath) => Ports;
