import { cpSync, mkdirSync, mkdtempSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { type EvoluSchema } from "../../src/facts/evoluStore.ts";
import { evoluTableOf } from "../../src/facts/evoluTables.ts";
import { versionOneIdOf } from "../../src/facts/factId.ts";
import { V1_EVOLU_TABLES } from "../../src/facts/v1/evoluTables.ts";
import { V1_FACTS, type V1Facts } from "../../src/facts/v1/schemas.ts";
import { V1_SQLITE_TABLES } from "../../src/facts/v1/sqliteTables.ts";
import { v1SqliteOf } from "../../src/facts/v1/stores.ts";
import {
  DALBO_SQLITE,
  migrationsFolderSchema,
  type SqliteSchema,
} from "../../src/facts/sqliteStore.ts";
import { sqliteTableOf } from "../../src/facts/sqliteTables.ts";
import { factTypeNameSchema } from "../../src/facts/schema.ts";

/**
 * An invented fact, `invented`, shaped as a slice update, and the migration that makes its table:
 * a fact added to version 1, shown with no new fact in dalbo (slice-003a2c, Design 3). On version 1's
 * schemas since slice-003a2a moved them to `v1/`.
 */
export const INVENTED_FACTS = { ...V1_FACTS, invented: V1_FACTS.sliceUpdate } as const;
type Invented = typeof INVENTED_FACTS;

const INVENTED_SQL = `CREATE TABLE \`invented\` (
\t\`id\` text PRIMARY KEY,
\t\`author\` text,
\t\`repo\` text NOT NULL,
\t\`slice\` text NOT NULL,
\t\`state\` text,
\t\`owner\` text,
\t\`note\` text,
\t\`at\` text NOT NULL
);
`;

/** Version 1's migrations, the first `count` of them, and the invented one after when asked. */
export const migrationsUpTo = (count: number, invented = false) => {
  const folder = mkdtempSync(join(tmpdir(), "dalbo-migrations-"));
  for (const name of readdirSync(DALBO_SQLITE.migrations).toSorted().slice(0, count)) {
    cpSync(join(DALBO_SQLITE.migrations, name), join(folder, name), { recursive: true });
  }
  if (invented) {
    mkdirSync(join(folder, "20261213120000_invented"));
    writeFileSync(join(folder, "20261213120000_invented", "migration.sql"), INVENTED_SQL);
  }
  return migrationsFolderSchema.parse(folder);
};

/** SQLite at version 1's first `count` migrations: an older dalbo's. */
export const sqliteUpTo = (count: number): SqliteSchema<V1Facts> =>
  v1SqliteOf(migrationsUpTo(count));

/** SQLite with the invented fact: version 1's five, then the invented migration. */
export const INVENTED_SQLITE = (): SqliteSchema<Invented> => ({
  facts: INVENTED_FACTS,
  tables: {
    ...V1_SQLITE_TABLES,
    invented: sqliteTableOf(factTypeNameSchema.parse("invented"), V1_FACTS.sliceUpdate),
  },
  migrations: migrationsUpTo(5, true),
  idOf: versionOneIdOf,
});

/** Evolu with the invented fact: its table made as each author's database is opened. */
export const INVENTED_EVOLU: EvoluSchema<Invented> = {
  facts: INVENTED_FACTS,
  tables: { ...V1_EVOLU_TABLES, invented: evoluTableOf(V1_FACTS.sliceUpdate) },
  idOf: versionOneIdOf,
};
