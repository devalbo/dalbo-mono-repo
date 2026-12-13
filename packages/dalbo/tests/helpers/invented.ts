import { cpSync, mkdirSync, mkdtempSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { type EvoluSchema } from "../../src/facts/evoluStore.ts";
import { EVOLU_TABLES, evoluTableOf } from "../../src/facts/evoluTables.ts";
import { FACTS } from "../../src/facts/schema.ts";
import {
  DALBO_SQLITE,
  migrationsFolderSchema,
  type SqliteSchema,
} from "../../src/facts/sqliteStore.ts";
import { SQLITE_TABLES, sqliteTableOf } from "../../src/facts/sqliteTables.ts";
import { factTypeNameSchema } from "../../src/facts/schema.ts";

/**
 * An invented fact, `invented`, shaped as a slice update, and the migration that makes its table:
 * the path slice-003a2a's facts will take, shown with no new fact in dalbo (slice-003a2c, Design 3).
 */
export const INVENTED_FACTS = { ...FACTS, invented: FACTS.sliceUpdate } as const;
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
export const sqliteUpTo = (count: number): SqliteSchema<typeof FACTS> => ({
  ...DALBO_SQLITE,
  migrations: migrationsUpTo(count),
});

/** SQLite with the invented fact: version 1's five, then the invented migration. */
export const INVENTED_SQLITE = (): SqliteSchema<Invented> => ({
  facts: INVENTED_FACTS,
  tables: {
    ...SQLITE_TABLES,
    invented: sqliteTableOf(factTypeNameSchema.parse("invented"), FACTS.sliceUpdate),
  },
  migrations: migrationsUpTo(5, true),
});

/** Evolu with the invented fact: its table made as each author's database is opened. */
export const INVENTED_EVOLU: EvoluSchema<Invented> = {
  facts: INVENTED_FACTS,
  tables: { ...EVOLU_TABLES, invented: evoluTableOf(FACTS.sliceUpdate) },
};
