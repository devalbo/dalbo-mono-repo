import { check, index, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { allText, textOrNull } from "./columns.ts";

/** Areas of code and clanker profiles (design/015, 014), apart from coordTables.ts to keep it short. */

export const area = sqliteTable(
  "area",
  {
    id: text().primaryKey(),
    author: text(),
    repo: text().notNull(),
    area: text().notNull(),
    projects: text(),
    paths: text(),
    principal: text(),
    note: text(),
    at: text().notNull(),
  },
  (t) => [
    check("area_texts", allText([t.id, t.repo, t.area, t.at])),
    check("area_author", textOrNull(t.author)),
    check("area_projects", textOrNull(t.projects)),
    check("area_paths", textOrNull(t.paths)),
    check("area_principal", textOrNull(t.principal)),
    check("area_note", textOrNull(t.note)),
    index("area_by_name").on(t.repo, t.area),
  ],
);

export const profile = sqliteTable(
  "profile",
  {
    id: text().primaryKey(),
    author: text(),
    repo: text().notNull(),
    agent: text().notNull(),
    purpose: text().notNull(),
    areas: text(),
    at: text().notNull(),
  },
  (t) => [
    check("profile_texts", allText([t.id, t.repo, t.agent, t.purpose, t.at])),
    check("profile_author", textOrNull(t.author)),
    check("profile_areas", textOrNull(t.areas)),
    index("profile_by_agent").on(t.repo, t.agent),
  ],
);

/** The area and profile tables. */
export const TEAM_TABLES = { area, profile } as const;
