import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";

/**
 * Every import tried on the lint's fences (slice-031f, FENCE-1), each once: a hole found is a row here. cl-vk7's,
 * cl-rp1's and cl-rv1's lists, from slice-031b's reviews.
 */

/** A file as if it were in the repo; its name matters where a fence is by a file's own. */
const plantedAtSchema = defaultBranded("PlantedAt", z.string().startsWith("packages/")).schema();
type PlantedAt = Inferred<typeof plantedAtSchema>;
const plantedCodeSchema = defaultBranded("PlantedCode", z.string().endsWith(";\n")).schema();
type PlantedCode = Inferred<typeof plantedCodeSchema>;

/** Each fence, by words only its message has. */
export const fenceSchema = z.enum([
  "run in browsers",
  "opens SQLite one way",
  "Evolu stays behind its fence",
  "version 1's schemas",
  "never by its folder",
  "never for its own src/",
  "for tests alone",
  "for its own tests, by path",
  "for dalbo-store-tests alone",
  "from another kind's folder",
]);
export type Fence = Inferred<typeof fenceSchema>;
const FENCE = fenceSchema.enum;
/** Refused by a rule that isn't one of the fences: a test's own temp folder. */
const TEMP_FOLDER = "tempFolder";

export interface FenceRow {
  readonly at: PlantedAt;
  readonly code: PlantedCode;
  /** Words of what refuses it; null where it's let by. */
  readonly refusedBy: Fence | typeof TEMP_FOLDER | null;
}

/** Each code in each place, all with one outcome. */
const rows = (
  places: readonly unknown[],
  codes: readonly unknown[],
  refusedBy: FenceRow["refusedBy"],
): readonly FenceRow[] =>
  places.flatMap((place) =>
    codes.map((code) => ({
      at: plantedAtSchema.parse(`packages/${String(place)}`),
      code: plantedCodeSchema.parse(code),
      refusedBy,
    })),
  );
const whole = (...from: readonly unknown[]): readonly PlantedCode[] =>
  from.map((path) =>
    plantedCodeSchema.parse(`import * as it from "${String(path)}";\nexport const planted = it;\n`),
  );
const inEach = (packages: readonly unknown[], file: unknown) =>
  packages.map((name) => `${String(name)}/${String(file)}`);

const STORES_FREE = ["facts", "store-json", "store-sqlite", "store-evolu"];
const WITH_SRC = [...STORES_FREE, "brands", "limits", "dalbo", "vitest-preset"];
const FACTS = "facts/src/planted.ts";
const COMMANDS = "dalbo/src/commands/planted.ts";
const BIN = "dalbo/bin/planted.ts";
const LIMITS_BIN = "limits/bin/planted.ts";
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
  ...rows([COMMANDS, BIN, "vitest-preset/src/planted.ts", LIMITS_BIN], WAYS, null),
  ...rows([BIN, "dalbo/src/adapters/planted.ts"], whole("node:fs/promises"), null),
  ...rows(["store-evolu/src/node/app.ts", "store-sqlite/src/nodeLock.ts"], whole("node:fs"), null),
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
  ...rows(["store-sqlite/src/sqliteFile.ts"], whole("node:sqlite"), null),
  ...rows(
    [
      ...inEach(["facts", "store-json", "store-sqlite"], "src/planted.ts"),
      COMMANDS,
      BIN,
      "dalbo/src/facts/planted.ts",
    ],
    EVOLU,
    FENCE["Evolu stays behind its fence"],
  ),
  ...rows(["store-evolu/src/planted.ts"], EVOLU, null),
  ...rows([COMMANDS], whole("../facts/v1/schemas.ts"), FENCE["version 1's schemas"]),
  ...rows(["dalbo/src/facts/migrating/planted.ts"], whole("../v1/schemas.ts"), null),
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
    [...inEach(WITH_SRC, "src/planted.ts"), BIN, LIMITS_BIN],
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
  ...rows(
    [...inEach(WITH_SRC, "src/planted.ts"), BIN, LIMITS_BIN],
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

/** Each kind of test from every other's folder, and what they share from each (slice-031d, KINDS-1). */
const KINDS = ["unit", "seams", "property", "integration"] as const;
const otherKinds = (
  kind: (typeof KINDS)[number] | "helpers",
  path: `${"../" | "../../"}<kind>/${"planted" | "a/b"}.ts`,
): readonly PlantedCode[] =>
  whole(...KINDS.filter((other) => other !== kind).map((other) => path.replace("<kind>", other)));
const KIND_ROWS = ["dalbo", "store-tests", "facts"].flatMap((name) => [
  ...rows(
    [`${name}/tests/helpers/planted.ts`],
    otherKinds("helpers", "../<kind>/planted.ts"),
    FENCE["from another kind's folder"],
  ),
  ...KINDS.flatMap((kind) => [
    ...rows(
      [`${name}/tests/${kind}/planted.ts`],
      otherKinds(kind, "../<kind>/planted.ts"),
      FENCE["from another kind's folder"],
    ),
    ...rows(
      [`${name}/tests/${kind}/deeper/planted.ts`],
      otherKinds(kind, "../../<kind>/a/b.ts"),
      FENCE["from another kind's folder"],
    ),
    ...rows(
      [`${name}/tests/${kind}/deeper/planted.ts`],
      whole(`../../${kind}/planted.ts`, "../../helpers/planted.ts", "../planted.ts"),
      null,
    ),
  ]),
]);

export const FENCE_ROWS: readonly FenceRow[] = [
  ...NODE_ROWS,
  ...STORE_ROWS,
  ...PACKAGE_ROWS,
  ...TEST_ROWS,
  ...OVERRIDE_ROWS,
  ...KIND_ROWS,
];
