#!/usr/bin/env node
// Writes the config's JSON Schema from its zod source (slice-003a2c, Design 1); a test holds the
// file equal to what this writes, as JSON; the script formats it after. Run by `pnpm --filter dalbo schemas:generate`.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { CONFIG_JSON_SCHEMA, configJsonSchema } from "../src/facts/layout/config.ts";

writeFileSync(
  join(import.meta.dirname, "..", CONFIG_JSON_SCHEMA),
  JSON.stringify(configJsonSchema()),
);
