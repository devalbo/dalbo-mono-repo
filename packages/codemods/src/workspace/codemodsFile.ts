import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
  fileTextSchema,
  type FolderPath,
  type JsonRead,
  readJson,
  repoPathSchema,
} from "dalbo-limits";
import { type CodemodsFile, codemodsFileSchema } from "#src/codemod.contract.ts";

/** `codemods.json`, at the root: the names to give, and the functions that only work a value out. One not there is as an empty one. */
const CODEMODS_FILE = repoPathSchema.parse("codemods.json");

export const codemodsFileAt = (root: FolderPath): JsonRead<CodemodsFile> =>
  existsSync(join(root, CODEMODS_FILE))
    ? readJson(
        (path) => fileTextSchema.parse(readFileSync(join(root, path), "utf8")),
        CODEMODS_FILE,
        codemodsFileSchema,
      )
    : { kind: "read", value: { names: [], pure: [] } };
