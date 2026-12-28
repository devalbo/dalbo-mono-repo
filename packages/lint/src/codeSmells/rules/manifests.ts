import { dirname } from "node:path";
import type { Context } from "@oxlint/plugins";
import type { z } from "zod";

/** What a rule reads of the package a file is in: its package.json, through a port, as no rule reads the disk itself. */

/** A folder on disk, as oxlint gives a rule its source file's path. */
type Folder = Context["filename"];

/** What a JSON file holds, read only: zod's own type of it is one that can be changed. */
export type JsonHeld =
  | Exclude<Json, readonly Json[] | Readonly<Record<Folder, Json>>>
  | readonly JsonHeld[]
  | JsonObject;
type Json = z.core.util.JSONType;
interface JsonObject {
  readonly [key: Folder]: JsonHeld;
}

/** A package.json, and its folder: `json` is null where it can't be read as JSON. */
export interface Manifest {
  readonly folder: Folder;
  readonly json: JsonHeld;
}

/** The package.json in `folder`, or null where it has none. */
export type ManifestAt = (folder: Folder) => Manifest | null;

const atOrAbove = (folder: Folder, manifestAt: ManifestAt): Manifest | null => {
  const held = manifestAt(folder);
  const parent = dirname(folder);
  return held !== null || parent === folder ? held : atOrAbove(parent, manifestAt);
};

/** The package.json of the package the file at `filename` is in: the nearest above it, or null where there's none. */
export const manifestOver = (filename: Folder, manifestAt: ManifestAt): Manifest | null =>
  atOrAbove(dirname(filename), manifestAt);
