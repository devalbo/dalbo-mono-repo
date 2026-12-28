import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { type Migration, migrationSchema } from "dalbo-store-interface";
import type { MigrationsFolder } from "#src/sqliteStore.ts";

/** This dalbo's migrations, as drizzle reads them: the folders by name, each hashed by its SQL. */
export const knownMigrations = (folder: MigrationsFolder): readonly Migration[] =>
  readdirSync(folder, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .toSorted()
    .map((name) => {
      const sql = readFileSync(join(folder, name, "migration.sql"));
      const hash = createHash("sha256").update(sql).digest("hex");
      return migrationSchema.parse({ name, hash });
    });
