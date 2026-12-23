#!/usr/bin/env node
// Writes the config's JSON Schema (slice-003a2c, Design 1), a JSON Schema a kind of row and the
// labels dalbo ships (slice-003a2a, Design 7, G5), from their zod sources; tests hold each file
// equal to what this writes; the script formats the schemas after. Run by
// `pnpm --filter dalbo schemas:generate`.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { CONFIG_JSON_SCHEMA, configJsonSchema } from "../src/facts/layout/config.ts";
import { kindJsonSchema, labelsJson } from "../src/facts/kinds/files.ts";
import {
  KIND_SCHEMAS_FOLDER,
  kindSchemaFileOf,
  LABELS_FILE,
} from "../src/workspace/shippedFiles.ts";
import { ROW_KINDS } from "../src/facts/kinds/lists.ts";

const here = join(import.meta.dirname, "..");
writeFileSync(join(here, CONFIG_JSON_SCHEMA), JSON.stringify(configJsonSchema()));
rmSync(join(here, KIND_SCHEMAS_FOLDER), { recursive: true, force: true });
mkdirSync(join(here, KIND_SCHEMAS_FOLDER), { recursive: true });
for (const kind of ROW_KINDS) {
  writeFileSync(join(here, kindSchemaFileOf(kind)), JSON.stringify(kindJsonSchema(kind)));
}
mkdirSync(join(here, "defaults"), { recursive: true });
writeFileSync(join(here, LABELS_FILE), labelsJson());
