import { sql } from "drizzle-orm";
import { check, index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { allText, isCount, orNull, textOrNull } from "./columns.ts";

/** The SQLite tables for slots and locks (slotSchema.ts). */
export const resource = sqliteTable(
  "resource",
  {
    id: text().primaryKey(),
    author: text(),
    resource: text().notNull(),
    slots: integer().notNull(),
    note: text(),
    at: text().notNull(),
  },
  (t) => [
    check("resource_texts", allText([t.id, t.resource, t.at])),
    check("resource_author", textOrNull(t.author)),
    check("resource_slots", sql`typeof(${t.slots}) = 'integer' AND ${t.slots} >= 1`),
    check("resource_note", textOrNull(t.note)),
  ],
);

export const claim = sqliteTable(
  "claim",
  {
    id: text().primaryKey(),
    author: text(),
    resource: text().notNull(),
    holder: text().notNull(),
    machine: text().notNull(),
    pid: integer(),
    expires: text(),
    waited: text(),
    note: text(),
    at: text().notNull(),
  },
  (t) => [
    check("claim_texts", allText([t.id, t.resource, t.holder, t.machine, t.at])),
    check("claim_author", textOrNull(t.author)),
    check("claim_pid", orNull(t.pid, isCount(t.pid))),
    check("claim_expires", textOrNull(t.expires)),
    check("claim_waited", textOrNull(t.waited)),
    check("claim_note", textOrNull(t.note)),
    index("claim_by_resource").on(t.resource),
  ],
);

export const waiting = sqliteTable(
  "waiting",
  {
    id: text().primaryKey(),
    author: text(),
    resource: text().notNull(),
    holder: text().notNull(),
    machine: text().notNull(),
    pid: integer(),
    expires: text(),
    at: text().notNull(),
  },
  (t) => [
    check("waiting_texts", allText([t.id, t.resource, t.holder, t.machine, t.at])),
    check("waiting_author", textOrNull(t.author)),
    check("waiting_pid", orNull(t.pid, isCount(t.pid))),
    check("waiting_expires", textOrNull(t.expires)),
    index("waiting_by_resource").on(t.resource),
  ],
);

export const release = sqliteTable(
  "release",
  {
    id: text().primaryKey(),
    author: text(),
    claim: text().notNull(),
    by: text().notNull(),
    at: text().notNull(),
  },
  (t) => [
    check("release_texts", allText([t.id, t.claim, t.by, t.at])),
    check("release_author", textOrNull(t.author)),
    index("release_by_claim").on(t.claim),
  ],
);

export const renewal = sqliteTable(
  "renewal",
  {
    id: text().primaryKey(),
    author: text(),
    claim: text().notNull(),
    by: text().notNull(),
    expires: text().notNull(),
    at: text().notNull(),
  },
  (t) => [
    check("renewal_texts", allText([t.id, t.claim, t.by, t.expires, t.at])),
    check("renewal_author", textOrNull(t.author)),
    index("renewal_by_claim").on(t.claim),
  ],
);

/** Each slot fact type's table. */
export const SLOT_TABLES = { resource, claim, waiting, release, renewal } as const;
