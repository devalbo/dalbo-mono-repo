import { readdir } from "node:fs/promises";
import { join } from "node:path";
import { defaultBranded } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import {
  APP_PREFIX,
  appIn,
  type EvoluFolder,
  type EvoluSchema,
  type EvoluStoreOptions,
  listerOver,
} from "./evoluStore.ts";
import type { FactSchemas } from "./schema.ts";
import { type Agent, agentSchema } from "./sliceSchema.ts";
import type { FactStore } from "./store.ts";

/**
 * An author's Evolu database: `dalbo-db-<author>-<owner id>.db` in the Evolu store's folder. A
 * SQLite file too, encrypted: its `.db` and its folder tell it from the SQLite store's
 * `dalbo-db.sqlite` (storeWhere.ts).
 */
export const evoluFileSchema = defaultBranded(
  "EvoluFile",
  z
    .string()
    .regex(
      /[\\/]dalbo-db-evolu[\\/]dalbo-db-[^\\/]+-[\w-]{22}\.db$/u,
      "an author's Evolu database is dalbo-db-evolu/dalbo-db-<author>-<owner id>.db",
    ),
).schema();
export type EvoluFile = Inferred<typeof evoluFileSchema>;

/**
 * Another author's Evolu database, opened to read it (slice-002a2, Design 1): no relay, no sync,
 * and no write, so nothing goes into a file its own author may be writing (a sync would; tried
 * 2026-12-07, in 002a2's story). Opened through Evolu as that author, with their secret from the
 * store's folder, as Evolu encrypts each author's file with their own key.
 */
/** What a reader says of a write or a keep: it refuses both, keeping none. */
const neverWritten = (author: string): Error =>
  new Error(`${author}'s Evolu database is open to read: it's never written`);

export const openEvoluReader = async <S extends FactSchemas<S>>(
  schema: EvoluSchema<S>,
  options: Omit<EvoluStoreOptions, "relay" | "syncWaitMs">,
): Promise<FactStore<S>> => {
  const { evolu, group, end } = await appIn(schema.tables, options.folder, options.author);
  return {
    // It refuses every write, keeping none.
    batches: "all-or-none",
    write: () => Promise.reject(neverWritten(options.author)),
    keep: () => Promise.reject(neverWritten(options.author)),
    list: listerOver(schema, evolu, group),
    exclusive: (body) => body(),
    close: end,
  };
};

/** Evolu's id in a database's name: 22 characters, letters, digits, `-` and `_`. */
const EVOLU_ID = /^[\w-]{22}\.db$/u;

/**
 * The file an author's Evolu database is kept in, or null before its author has opened it: by its
 * name, `dalbo-db-<author>-<id>.db`, the id's length telling `cl` apart from `cl-vk7`.
 */
export const evoluFileOf = async (
  folder: EvoluFolder,
  author: Agent,
): Promise<EvoluFile | null> => {
  const prefix = `${APP_PREFIX}-${author}-`;
  const name = (await readdir(folder)).find(
    (each) => each.startsWith(prefix) && EVOLU_ID.test(each.slice(prefix.length)),
  );
  return name === undefined ? null : evoluFileSchema.parse(join(folder, name));
};

/**
 * The authors whose Evolu database is in the folder: each with a secret and a file. An author with
 * a secret and no file yet is left out, so dalbo never makes a database for someone else.
 */
export const evoluAuthorsIn = async (folder: EvoluFolder): Promise<readonly Agent[]> => {
  const secrets = (await readdir(join(folder, "authors")).catch(() => [])).filter((name) =>
    name.endsWith(".secret"),
  );
  const named = secrets.map((name) => agentSchema.parse(name.slice(0, -".secret".length)));
  const kept = await Promise.all(
    named.map(async (each) => ((await evoluFileOf(folder, each)) === null ? null : each)),
  );
  return kept.filter((each) => each !== null);
};
