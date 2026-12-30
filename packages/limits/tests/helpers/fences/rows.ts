import { FENCE, type FenceRow, inEach, rows, TEMP_FOLDER, whole } from "./planted.ts";
import { KIND_ROWS } from "./kindRows.ts";

/**
 * Every import tried on the lint's fences (slice-031f, FENCE-1), each once: a hole found is a row here. cl-vk7's,
 * cl-rp1's and cl-rv1's lists, from slice-031b's reviews.
 */

const STORES_FREE = ["facts", "store-combined", "store-json", "store-sqlite", "store-evolu"];
const WITH_SRC = [...STORES_FREE, "brands", "limits", "lint", "dalbo", "vitest-preset"];
const FACTS = "facts/src/planted.ts";
const COMMANDS = "dalbo/src/commands/planted.ts";
const BIN = "dalbo/bin/planted.ts";
const LIMITS_BIN = "limits/bin/planted.ts";
/** What every checker prints by, in a package whose own code is free of Node (slice-023h). */
const BRANDS_BIN = "brands/bin/planted.ts";
const FREE_OF_NODE = [
  ...inEach([...STORES_FREE, "brands", "limits"], "src/planted.ts"),
  "dalbo/src/facts/planted.ts",
  "dalbo/src/facts/migrating/planted.ts",
];

/** The ways an import is written, but the plain one. */
const WAYS = [
  `import { readFileSync } from "fs";\nexport const planted = readFileSync;\n`,
  `export const planted = async () => import("node:fs");\n`,
  `export { readFileSync } from "node:fs";\n`,
  `import type { Stats } from "node:fs";\nexport type Planted = Stats;\n`,
];
const EVOLU = whole("@evolu/common", "@evolu/common/local-first");

const NODE_ROWS = [
  ...rows(
    FREE_OF_NODE,
    whole("node:fs", "node:fs/promises", "node:timers/promises", "fs/promises", "path"),
    FENCE["run in browsers"],
  ),
  ...rows(FREE_OF_NODE, WAYS, FENCE["run in browsers"]),
  ...rows(
    [FACTS],
    [
      ...whole("module"),
      `import "node:fs";\n`,
      `import fs = require("node:fs");\nexport const planted = fs;\n`,
    ],
    FENCE["run in browsers"],
  ),
  ...rows([COMMANDS, BIN, "vitest-preset/src/planted.ts", LIMITS_BIN, BRANDS_BIN], WAYS, null),
  ...rows([BIN, "dalbo/src/adapters/planted.ts"], whole("node:fs/promises"), null),
  ...rows(["store-evolu/src/node/app.ts", "store-sqlite/src/nodeLock.ts"], whole("node:fs"), null),
  ...rows(["store-sqlite/src/keeping/copied.ts"], whole("node:fs/promises"), null),
  ...rows(
    ["store-sqlite/src/keeping/migrations.ts", "store-sqlite/src/keeping/sqliteKeeping.ts"],
    whole("node:fs"),
    null,
  ),
  // Ours, named as Node's are: a fence written as a `group` refused the two with no ending (cl-rv1/385#2).
  ...rows(FREE_OF_NODE, whole("./path/x.ts", "./events.ts", "./process/read.ts"), null),
  ...rows(
    [FACTS],
    whole("./events", "dalbo-facts/events", "../url/b.ts", "../../x/os/c.ts", "fsx"),
    null,
  ),
  // Left so: no import, or a type alone (cl-rp1/305, cl-rv1/385).
  ...rows(
    [FACTS],
    [
      `export const planted = process.getBuiltinModule("node:fs");\n`,
      `export type Planted = import("node:fs").Stats;\n`,
      `export const planted = (at: string) => createRequire(at)("node:fs");\n`,
    ],
    null,
  ),
];

const STORE_ROWS = [
  ...rows(
    [COMMANDS, BIN, "store-sqlite/src/sqliteStore.ts", "store-evolu/src/node/files.ts"],
    whole("node:sqlite"),
    FENCE["opens SQLite one way"],
  ),
  // Any other package that may use Node, the shared folder's own but for its one file (slice-031h2).
  ...rows(
    [
      "shared-dalbo-folder/src/node/planted.ts",
      "vitest-preset/src/planted.ts",
      "lint/bin/planted.ts",
      LIMITS_BIN,
      BRANDS_BIN,
    ],
    whole("node:sqlite"),
    FENCE["opens SQLite one way"],
  ),
  ...rows(
    ["store-sqlite/src/sqliteFile.ts", "shared-dalbo-folder/src/node/sqlite.ts"],
    whole("node:sqlite"),
    null,
  ),
  ...rows(
    [
      ...inEach(["facts", "store-combined", "store-json", "store-sqlite"], "src/planted.ts"),
      COMMANDS,
      BIN,
      "dalbo/src/facts/planted.ts",
    ],
    EVOLU,
    FENCE["Evolu stays behind its fence"],
  ),
  ...rows(["store-evolu/src/planted.ts"], EVOLU, null),
  ...rows(
    [COMMANDS],
    whole("../facts/v1/schemas.ts", "#src/facts/v1/schemas.ts"),
    FENCE["version 1's schemas"],
  ),
  ...rows(["dalbo/src/facts/migrating/planted.ts"], whole("../v1/schemas.ts"), null),
];

const PARSER_ROWS = [
  ...rows(
    ["index", "planted", "lint/readonlyTypes", "packageRules/rules"].map(
      (name) => `limits/src/${name}.ts`,
    ),
    whole("vite", "./switchedOff/found.ts", "../switchedOff/found.ts", "#src/switchedOff/found.ts"),
    FENCE["loads the parser"],
  ),
  ...rows(["limits/src/switchedOff/found.ts", LIMITS_BIN], whole("vite"), null),
  ...rows([LIMITS_BIN], whole("../src/switchedOff/command.ts"), null),
];

const PACKAGE_ROWS = [
  ...rows(
    inEach(WITH_SRC, "src/planted.ts"),
    whole("../../store-tests/src/index.ts", "../../store-tests/tests/x.ts"),
    FENCE["never by its folder"],
  ),
  ...rows([BIN], whole("../../store-json/src/index.ts"), FENCE["never by its folder"]),
  ...rows(inEach(WITH_SRC, "src/planted.ts"), whole("dalbo-brands"), null),
  ...rows(
    [...inEach(WITH_SRC, "src/planted.ts"), BIN, LIMITS_BIN, BRANDS_BIN],
    whole("../shared-test/index.ts", "../tests/helpers/x.ts"),
    FENCE["never for its own src/"],
  ),
  ...rows(
    [COMMANDS, BIN, FACTS, "store-json/src/deep/planted.ts"],
    whole("../../shared-test/index.ts", "../../tests/helpers/x.ts"),
    FENCE["never for its own src/"],
  ),
  ...rows(
    ["store-json/src/deep/planted.ts"],
    whole("../shared-test/index.ts"),
    FENCE["never for its own src/"],
  ),
  ...rows([FACTS], whole("./tests/a.ts", "../tests.ts", "../shared-testing/a.ts"), null),
  // By a package's own `imports` too, and its own code by them let by (slice-023a).
  ...rows(
    [...inEach(WITH_SRC, "src/planted.ts"), BIN, LIMITS_BIN, BRANDS_BIN],
    whole("#tests/helpers/x.ts", "#shared-test/index.ts"),
    FENCE["never for its own src/"],
  ),
  ...rows([FACTS, BIN], whole("#src/x.ts", "#src/tests/x.ts"), null),
  ...rows(
    [...inEach(WITH_SRC, "src/planted.ts"), BIN, LIMITS_BIN, BRANDS_BIN],
    whole("dalbo-facts/shared-test", "dalbo/shared-test", "dalbo-vitest-preset"),
    FENCE["for tests alone"],
  ),
];

const TEST_ROWS = [
  ...rows(
    inEach(WITH_SRC, "tests/planted.ts"),
    whole("dalbo/shared-test"),
    FENCE["for dalbo-store-tests alone"],
  ),
  ...rows(
    [
      ...inEach(
        WITH_SRC.filter((name) => name !== "dalbo"),
        "tests/planted.ts",
      ),
      "facts/shared-test/planted.ts",
    ],
    whole("dalbo-store-json/shared-test"),
    FENCE["for its own tests, by path"],
  ),
  ...rows(
    inEach(["dalbo", "store-tests"], "tests/planted.ts"),
    whole("dalbo-store-json/shared-test"),
    null,
  ),
  ...rows(["store-tests/tests/planted.ts"], whole("dalbo/shared-test"), null),
  // The interface is no store: its stores in memory are for whoever puts stores together (slice-062f).
  ...rows(["facts/tests/planted.ts"], whole("dalbo-store-interface/shared-test"), null),
  ...rows(
    inEach(["facts", "dalbo"], "tests/planted.ts"),
    whole("../../brands/src/index.ts"),
    FENCE["never by its folder"],
  ),
  ...rows(inEach(["facts", "dalbo"], "tests/planted.ts"), whole("../shared-test/index.ts"), null),
  ...rows(
    inEach(["facts", "dalbo"], "tests/planted.ts"),
    [`import { mkdtempSync } from "node:fs";\nexport const planted = mkdtempSync;\n`],
    TEMP_FOLDER,
  ),
];

/** A fence each place holds by its own override, one import of each: a slip in one override shows here (cl-rv1/392). */
const OVERRIDE_ROWS = [
  ...rows(
    ["dalbo/src/facts/layout/backup.ts", "dalbo/src/facts/migrating/readOld.ts"],
    whole("node:sqlite"),
    FENCE["opens SQLite one way"],
  ),
  // SQLite's store, by dalbo's adapters alone (slice-062a).
  ...rows(
    [
      ...inEach(["commands", "facts", "recording", "facts/migrating"], "planted.ts").map(
        (file) => `dalbo/src/${file}`,
      ),
      BIN,
      "dalbo/src/facts/layout/backup.ts",
      "dalbo/src/facts/migrating/readOld.ts",
    ],
    whole("dalbo-store-sqlite"),
    FENCE["only its src/adapters"],
  ),
  ...rows(
    [
      "dalbo/src/adapters/planted.ts",
      "dalbo/src/adapters/node/planted.ts",
      "dalbo/tests/planted.ts",
    ],
    whole("dalbo-store-sqlite"),
    null,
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

export const FENCE_ROWS: readonly FenceRow[] = [
  ...NODE_ROWS,
  ...STORE_ROWS,
  ...PARSER_ROWS,
  ...PACKAGE_ROWS,
  ...TEST_ROWS,
  ...OVERRIDE_ROWS,
  ...KIND_ROWS,
];
