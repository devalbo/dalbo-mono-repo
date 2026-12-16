#!/usr/bin/env node
// Writes the config's JSON Schema (slice-003a2c, Design 1), a JSON Schema a kind of row and the
// labels dalbo ships (slice-003a2a, Design 7, G5), and the command catalog's (slice-016a, Design 1), from their zod sources; tests hold each file
// equal to what this writes; the script formats the schemas after. Run by
// `pnpm --filter dalbo schemas:generate`.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { CATALOG_JSON_SCHEMA, catalogJsonSchema } from "../src/catalog/schema.ts";
import { CONFIG_JSON_SCHEMA, configJsonSchema } from "../src/facts/layout/config.ts";
import {
  KIND_SCHEMAS_FOLDER,
  kindJsonSchema,
  kindSchemaFileOf,
  LABELS_FILE,
  labelsJson,
} from "../src/facts/kinds/files.ts";
import { ROW_KINDS } from "../src/facts/kinds/lists.ts";

const here = join(import.meta.dirname, "..");
writeFileSync(join(here, CONFIG_JSON_SCHEMA), JSON.stringify(configJsonSchema()));
writeFileSync(join(here, CATALOG_JSON_SCHEMA), JSON.stringify(catalogJsonSchema()));
rmSync(join(here, KIND_SCHEMAS_FOLDER), { recursive: true, force: true });
mkdirSync(join(here, KIND_SCHEMAS_FOLDER), { recursive: true });
for (const kind of ROW_KINDS) {
  writeFileSync(join(here, kindSchemaFileOf(kind)), JSON.stringify(kindJsonSchema(kind)));
}
mkdirSync(join(here, "defaults"), { recursive: true });
writeFileSync(join(here, LABELS_FILE), labelsJson());
