import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";

/** A package's folder, from the top of dalbo's repo. */
export const ownFolderSchema = defaultBranded("OwnFolder", z.string().min(1)).schema();
export type OwnFolder = Inferred<typeof ownFolderSchema>;

/**
 * The folders dalbo's own code is in: its package, and each it depends on (slice-031b). A change not committed in any
 * of them is a dalbo not released. Kept here since it ships with dalbo; a test holds it to the package.json's.
 */
export const OWN_FOLDERS: readonly OwnFolder[] = [
  "packages/brands",
  "packages/dalbo",
  "packages/facts",
  "packages/shared-dalbo-folder",
  "packages/store-combined",
  "packages/store-evolu",
  "packages/store-interface",
  "packages/store-json",
  "packages/store-sqlite",
  "packages/version-control",
  "packages/version-control-git",
].map((folder) => ownFolderSchema.parse(folder));
