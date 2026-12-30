import { type Inferred, nonEmptyFreeText, type ShownWords } from "dalbo-brands";
import { z } from "zod";
import { packageUseSchema } from "#src/partRules/parts.contract.ts";
import { type CheckReport, repoPathSchema } from "#src/report.ts";

/**
 * slice-062e, Design 6: `store-named`, the rule of `part-rules` that no code of `dalbo` asks which store it has. By cl-albo1, 2026-12-29, from cl-vk7/936. In
 * `packages/limits/src/partRules/`, beside `parts.contract.ts`. In the lint it's `parts/store-named`, in the plugin there is, and `part-rules` says both rules' refusals in one report, this one's counted as `store-named`.
 *
 * **It holds `packages/dalbo/src` and `packages/dalbo/bin`, and nothing else:** a store's own package has to say its name.
 */

/** Every name that says which store, or how many: a store's own; `parity`, the stores together; and `trio`, which `init` takes for all three. */
export const storeWordSchema = z.enum(["sqlite", "evolu", "jsonl-fs", "parity", "trio"]);

/** `it-stays`, for one that names no store, or that says one as a person would. */
export const tillSchema = z.enum(["slice-062h", "it-stays"]);

/** What's let by: one file, or all in a folder, by its whole path. A row that lets by nothing, its file or folder gone or with no finding in it, is refused by its `at`. */
export const letBySchema = z.strictObject({
  at: repoPathSchema,
  till: tillSchema,
  why: nonEmptyFreeText("why a store may be named here"),
});
export type LetBy = Inferred<typeof letBySchema>;

export const storeNamedTableSchema = z
  .array(letBySchema)
  .min(1)
  .refine((rows) => new Set(rows.map(({ at }) => at)).size === rows.length, "a place has one row");
export type StoreNamedTable = Inferred<typeof storeNamedTableSchema>;

const { line } = packageUseSchema.options[0].shape;
const named = nonEmptyFreeText("the word, as it's written");

/**
 * One place a store is named, by the lint. A name within a longer text is none.
 * - `value`: one of `storeWordSchema` as a whole text, in code or in a type, since a value of that type is there to be compared; and `JSONL_FS`, where it's used or imported, by whatever name it's then given.
 * - `key`: one of those as a key, written, `{ sqlite: … }`, or read, `seen.sqlite`, since a table made where it's let by could be looked up by it anywhere.
 * - `opens`: `openJson`, `openSqlite` or `openEvolu`, imported, called or handed on.
 * - `json-root`: `jsonRootOf`, `jsonRootIn` or `jsonRoot`, used, read or imported: each asks for the JSON store with no name written.
 */
export const storeNamingSchema = z.strictObject({
  is: z.enum(["value", "key", "opens", "json-root"]),
  file: repoPathSchema,
  line,
  named,
});
export type StoreNaming = Inferred<typeof storeNamingSchema>;

/** What the lint found, and every file it was asked of. */
export interface StoresLookedAt {
  readonly found: readonly StoreNaming[];
  readonly held: readonly Inferred<typeof repoPathSchema>[];
}
/** What was looked at, judged: a line for each naming that no row lets by, and for each row that lets by nothing. */
export type StoreNamedReport = (looked: StoresLookedAt, table: StoreNamedTable) => CheckReport;

/** What a refusal says to do, whichever it is. */
export type InsteadOfNaming = (naming: StoreNaming) => ShownWords;

const A_LOCKS_NAME = "sqlite is a lock's name here, and not a store's";

export const STORE_NAMED_TABLE: StoreNamedTable = storeNamedTableSchema.parse([
  {
    at: "packages/dalbo/src/adapters",
    till: "slice-062h",
    why: "it opens the stores",
  },
  {
    at: "packages/dalbo/src/facts",
    till: "slice-062h",
    why: "it makes, judges, copies and brings up a store's folder, store by store",
  },
  {
    at: "packages/dalbo/src/commands/store",
    till: "slice-062h",
    why: "it makes stores and brings them up, and every command opens its store by it",
  },
  {
    at: "packages/dalbo/src/commands/copying",
    till: "slice-062h",
    why: "it copies one store to another",
  },
  {
    at: "packages/dalbo/src/cli/initCli.ts",
    till: "slice-062h",
    why: "it says what making a store did",
  },
  {
    at: "packages/dalbo/src/cli/factsCli.ts",
    till: "slice-062h",
    why: "it says what copying the stores did",
  },
  {
    at: "packages/dalbo/src/cli/migrateCli.ts",
    till: "slice-062h",
    why: "it says what bringing the stores up did",
  },
  { at: "packages/dalbo/src/recording/usage/lockTimes.ts", till: "it-stays", why: A_LOCKS_NAME },
  {
    at: "packages/dalbo/src/recording/usage/lockTimings.contract.ts",
    till: "it-stays",
    why: A_LOCKS_NAME,
  },
  {
    at: "packages/dalbo/src/workspace/shipped/builtHere.contract.ts",
    till: "it-stays",
    why: "a build is tried by typing init as a person would, for all three stores",
  },
  {
    at: "packages/dalbo/bin/dev.ts",
    till: "it-stays",
    why: "it types init as a person would, and somebody has to say which store to make",
  },
]);
