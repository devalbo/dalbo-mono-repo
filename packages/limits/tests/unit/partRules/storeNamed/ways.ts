import type { Count, Words } from "#tests/helpers/written.ts";

/** Each way code can ask which store it has, and what's no asking (slice-062e, Design 6). By cl-vk7, who doesn't build the check. */

/** Where a template puts a value in. */
const PUT = "${";

/** What's written on a file's one line, and how many times it asks there. */
export type Asking = readonly [text: Words, times: Count];

/** A store's name as a value: compared with, looked for, given on or kept. */
export const BY_VALUE: readonly Asking[] = [
  ['if (store === "sqlite") a();', 1],
  ['if ("evolu" !== store) a();', 1],
  ["if (store === `parity`) a();", 1],
  ["const a = 'jsonl-fs';", 1],
  [String.raw`const a = "sq\x6cite";`, 1],
  ['switch (store) { case "sqlite": a(); }', 1],
  ['stores.includes("evolu");', 1],
  ['new Set(["sqlite", "evolu"]);', 2],
  ['open("sqlite", me);', 1],
  ['const a = { store: "evolu" };', 1],
  ['const { store = "sqlite" } = a;', 1],
  ['const a = isOne ? "sqlite" : "evolu";', 2],
  ['const a = <const>"sqlite";', 1],
  ['export default "parity";', 1],
  ['const a = ["init", "--store", "trio"];', 1],
  ['interface A { readonly store: "sqlite" }', 1],
  ['type A = "evolu" | "jsonl-fs";', 2],
  ['type A = Record<"sqlite", B>;', 1],
  ["type A = `parity`;", 1],
];

/** The JSON store's name by the word our code has for it. */
export const BY_JSONL_FS: readonly Asking[] = [
  ["if (store === JSONL_FS) a();", 1],
  ["stores.includes(JSONL_FS);", 1],
  [`const a = \`${PUT}JSONL_FS}\`;`, 1],
  ["const a = facts.JSONL_FS;", 1],
  ["const a = { JSONL_FS };", 1],
  ["const a = { [JSONL_FS]: 1 };", 1],
  ["type A = typeof JSONL_FS;", 1],
  ['import { JSONL_FS } from "dalbo-facts";', 1],
  ['import { JSONL_FS as a } from "dalbo-facts";', 1],
  ['import { type A, JSONL_FS } from "dalbo-facts"; if (store === JSONL_FS) a();', 2],
  ['export { JSONL_FS } from "dalbo-facts";', 1],
];

/** A table by store decides by it. */
export const BY_KEY: readonly Asking[] = [
  ["const a = { sqlite: 1 };", 1],
  ["const a = { evolu: 1, parity: 2 };", 2],
  ['const a = { "jsonl-fs": 1 };', 1],
  ["const { sqlite } = a;", 1],
  ["const { evolu: b } = a;", 1],
  ["const a = b.sqlite;", 1],
  ["const a = b?.parity;", 1],
  ['const a = b["sqlite"];', 1],
  ["interface A { readonly evolu: B }", 1],
];

/** Opening one, by its port. */
export const BY_OPENING: readonly Asking[] = [
  ["facts.openJson(judged, as);", 1],
  ["facts.openSqlite(judged, me);", 1],
  ["facts.openEvolu(judged, as);", 1],
  ["openJson(judged, as);", 1],
  ["ctx.facts?.openEvolu(judged, as);", 1],
  ['facts["openSqlite"](judged, me);', 1],
  ["const { openJson } = facts;", 1],
  ["const open = facts.openJson;", 1],
  ["give(openEvolu);", 1],
  ['import { openJson } from "#src/a.ts";', 1],
  ['import { openSqlite as a } from "#src/a.ts";', 1],
];

/** Asking for the JSON store with no name written. */
export const BY_ITS_ROOT: readonly Asking[] = [
  ["const a = jsonRootOf(config);", 1],
  ["const a = jsonRootIn(config);", 1],
  ["const a = judged.jsonRoot;", 1],
  ["const a = judged?.jsonRoot;", 1],
  ['const a = judged["jsonRoot"];', 1],
  ["const { jsonRoot } = judged;", 1],
  ["const { jsonRoot: a } = judged;", 1],
  ["configs.map(jsonRootOf);", 1],
  ['import { jsonRootIn } from "#src/a.ts";', 1],
  ['import { jsonRootOf as a } from "#src/a.ts";', 1],
];

/** What asks for no store. */
export const NO_ASKING: readonly Asking[] = [
  ['const a = "sqlite and evolu took them";', 0],
  [`const a = \`copied to sqlite, ${PUT}b}\`;`, 0],
  ['const a = "SQLite";', 0],
  ['const a = "sqlite-wal";', 0],
  ['const a = "the JSON store";', 0],
  ["// sqlite", 0],
  ['/* if (store === "sqlite") */', 0],
  ["const a = store.writesTo.pages;", 0],
  ["const a = recordsFolderOf(config);", 0],
  ["const store = await ctx.facts.openPages(judged, as);", 0],
  ["const a = namedInBoth(b, c);", 0],
  ["const a = shown;", 0],
  ["const sqliteLater = 1;", 0],
  ["const a = b.sqliteLater;", 0],
  ['import { DatabaseSync } from "node:sqlite";', 0],
  ['type A = "sqlite-wal";', 0],
  ["const a = b.openPages;", 0],
];
