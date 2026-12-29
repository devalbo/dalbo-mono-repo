import type { StoreId } from "#src/facts/layout/config.ts";
import { judge, type StoreVersion, versionFound } from "#src/facts/layout/version.ts";
import type { OneStore } from "#src/commands/store/rebuilding.ts";
import type { MigrateTodo } from "./migrateTodo.contract.ts";
import { migrateTodoOf } from "./migrateTodo.ts";
import type { Under } from "./under.ts";

/** How a store stands before `facts migrate`: Evolu's by the config's claim, SQLite's by its own file's list beside it (slice-062, Design 5). */

export type BringUp = Extract<MigrateTodo, { readonly is: "bring-up" }>;

/** The version it's refused by, or found current; or, older, what's to be done to it. */
export interface Standing {
  readonly version: StoreVersion;
  readonly bringUp: BringUp | null;
}

/** What's to be done to SQLite's store, as any store's version is said: one past its config lacks nothing, and is older still. */
export const versionToDo = (store: StoreId, todo: MigrateTodo): StoreVersion => {
  switch (todo.is) {
    case "nothing":
      return { is: "current" };
    case "bring-up":
      return { is: "older", why: [{ why: "migrations", store, missing: todo.missing }] };
    case "refused":
      return versionFound(store, todo.differs);
    case "config-unknown":
      return { is: "diverged", unknown: { migration: todo.version } };
  }
};

const inTheFile = (version: StoreVersion): BringUp | null =>
  version.is === "older"
    ? {
        is: "bring-up",
        configFirst: null,
        missing: version.why.flatMap(({ missing }) => missing),
        rowsFrom: "the-file",
      }
    : null;

/** The config is judged first, so one this dalbo doesn't know, or a file that isn't there, is refused and no file asked. */
export const standingOf = async (
  { ctx, where, seen }: Pick<Under, "ctx" | "where" | "seen">,
  one: OneStore,
): Promise<Standing> => {
  const { known } = ctx.facts;
  const version = judge(seen, known, where.repo, [one.id]);
  const isKnown = version.is === "current" || version.is === "older";
  if (one.type === "evolu" || !isKnown) return { version, bringUp: inTheFile(version) };
  const found = await ctx.facts.sqliteList(where.folder);
  const todo = migrateTodoOf(found, one.version, known);
  return { version: versionToDo(one.id, todo), bringUp: todo.is === "bring-up" ? todo : null };
};
