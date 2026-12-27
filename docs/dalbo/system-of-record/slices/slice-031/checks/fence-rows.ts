/** A fence each place holds by its own override, one import of each: a slip in one override shows here (cl-rv1/392). */
const OVERRIDE_ROWS = [
  ...rows(
    ["dalbo/src/facts/layout/backup.ts", "dalbo/src/facts/migrating/readOld.ts"],
    whole("node:sqlite"),
    FENCE["opens SQLite one way"],
  ),
  ...rows(
    [
      "dalbo/src/facts/layout/backup.ts",
      "dalbo/src/facts/migrating/planted.ts",
      "dalbo/src/facts/migrating/readOld.ts",
      "store-sqlite/src/sqliteStore.ts",
      "store-sqlite/src/sqliteFile.ts",
    ],
    whole("@evolu/common"),
    FENCE["Evolu stays behind its fence"],
  ),
  ...rows(
    [
      ...inEach(STORES_FREE, "src/planted.ts"),
      "dalbo/src/facts/planted.ts",
      "dalbo/src/facts/layout/backup.ts",
      "store-evolu/src/node/files.ts",
      "store-sqlite/src/sqliteStore.ts",
      "store-sqlite/src/sqliteFile.ts",
    ],
    whole("../v1/schemas.ts"),
    FENCE["version 1's schemas"],
  ),
  ...rows(
    [FACTS],
    whole("../../../packages/store-json/src/index.ts", "../../store-json/shared-test/index.ts"),
    FENCE["never by its folder"],
  ),
  ...rows(
    ["vitest-preset/bin/planted.ts"],
    whole("../../store-json/src/index.ts"),
    FENCE["never by its folder"],
  ),
  ...rows(
    ["facts/tests/planted.ts"],
    ["node:fs/promises", "fs", "fs/promises"].map(
      (from) => `import { mkdtemp } from "${from}";\nexport const planted = mkdtemp;\n`,
    ),
    TEMP_FOLDER,
  ),
];
