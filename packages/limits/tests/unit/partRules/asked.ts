import type { PackageName } from "#src/limitsApproved/check.ts";
import { packageNameSchema } from "#src/limitsApproved/check.ts";
import {
  type PackageUse,
  packageUseSchema,
  type PartList,
  partListSchema,
  type PartTable,
  partTableSchema,
} from "#src/partRules/parts.contract.ts";
import type { Count, Words } from "#tests/helpers/written.ts";

/** What part-rules' tests give it: a table of a few parts, uses, and lists, in few words (slice-063). */

export const COMMANDS = "packages/dalbo/src/commands";
export const A = `${COMMANDS}/a.ts`;
export const B = `${COMMANDS}/b.ts`;
export const ADAPTER = "packages/dalbo/src/adapters/store.ts";
export const LOADER = "packages/dalbo/bin/here.ts";
export const JSON_STORE = "dalbo-store-json";
export const SQLITE = "dalbo-store-sqlite";
export const INSTEAD = "ask the interface";
export const TABLE_AT = "PART_TABLE, in packages/limits/src/partRules/parts.contract.ts";

export const listOf = (files: Readonly<Record<Words, readonly Words[]>>): PartList =>
  partListSchema.parse({ approval: "devalbo, for the tests", files });

export type Row = readonly [folder: Words, uses: readonly Words[]];
export const ROWS: readonly Row[] = [
  ["packages/dalbo/bin", ["dalbo-facts"]],
  ["packages/dalbo/src/adapters", ["dalbo-facts", JSON_STORE, SQLITE]],
  [COMMANDS, ["dalbo-facts"]],
];
export const tableOf = (rows: readonly Row[], mayWorkOut: readonly Words[]): PartTable =>
  partTableSchema.parse({
    parts: rows.map(([folder, uses]) => ({ folder, uses })),
    mayWorkOut: mayWorkOut.map((file) => ({ file, why: "a test's" })),
    kept: [{ packages: [JSON_STORE, SQLITE], instead: INSTEAD }],
  });
export const TABLE = tableOf(ROWS, []);
export const NONE = listOf({});

export const used = (file: Words, uses: Words, line: Count): PackageUse =>
  packageUseSchema.parse({ is: "used", file, line, uses });
export const passedOn = (file: Words, uses: Words, line: Count): PackageUse =>
  packageUseSchema.parse({ is: "passed-on", file, line, uses });
export const untold = (
  file: Words,
  line: Count,
  by: "worked-out" | "leaves-its-package",
): PackageUse => packageUseSchema.parse({ is: "untold", file, line, by });

export const NAMES: readonly PackageName[] = [
  "dalbo",
  "dalbo-facts",
  "dalbo-limits",
  JSON_STORE,
  SQLITE,
].map((name) => packageNameSchema.parse(name));
