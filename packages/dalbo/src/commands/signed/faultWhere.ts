import { shownWords, shownWordsSchema } from "dalbo-brands";
import { type Agent, type HeldStore, JSON_STORE_FILES, JSONL_FS } from "dalbo-facts";
import { EvoluUnreadableError } from "dalbo-store-evolu";
import { LineUnreadableError } from "dalbo-store-interface";
import { z } from "zod";
import { inStoreSchema, type Where } from "#src/recording/trouble/storeFault.contract.ts";

/** Where a store's fault was, for its report (slice-033d2, Design 1): whose database or secret, or which file; never a path of this computer's. */

/** SQLite's one database, which is nobody's. */
export const SQLITES: Where = { is: "database", of: null, making: false };

/** A file, by its place in the store's folder; null for one that can't be said so. */
export const fileWhere = (file: LineUnreadableError["log"]): Where | null => {
  const inStore = inStoreSchema.safeParse(file);
  return inStore.success ? { is: "file", file: inStore.data } : null;
};

/** What of Evolu's failed. */
export const evoluWhere = ({ failed }: Pick<EvoluUnreadableError, "failed">): Where => {
  switch (failed.is) {
    case "database":
      return { is: "database", of: failed.author, making: false };
    case "making":
      return { is: "database", of: failed.author, making: true };
    case "secret":
      return { is: "secret", of: failed.author };
    case "folder":
      return { is: "evolu-folder" };
  }
};

/** An error and each it was caused by, the outermost first. */
const causesOf = (thrown: Error): readonly Error[] =>
  thrown.cause instanceof Error ? [thrown, ...causesOf(thrown.cause)] : [thrown];

const pathedSchema = z.looseObject({ path: shownWordsSchema });
/** What's in the JSON store of a path, from its own folder on: `store/slices/…`. */
const IN_JSON = new RegExp(`^.*[\\\\/](?=${JSON_STORE_FILES.store}[\\\\/])`, "u");

/** The JSON store's file: a log that's no log, or what the computer named as it refused; null where it named none. */
const jsonWhere = (each: Error): Where | null => {
  if (each instanceof LineUnreadableError) return fileWhere(each.log);
  const { data } = pathedSchema.safeParse(each);
  return data !== undefined && IN_JSON.test(data.path)
    ? fileWhere(shownWords(data.path.replace(IN_JSON, "")))
    : null;
};

/** Where `store` refused a write of `me`'s: Evolu's go in their own database alone. */
export const writeWhere = (thrown: Error, store: HeldStore, me: Agent): Where | null => {
  if (store === "sqlite") return SQLITES;
  const causes = causesOf(thrown);
  if (store === JSONL_FS)
    return causes.map((each) => jsonWhere(each)).find((at) => at !== null) ?? null;
  const evolus = causes.find((each) => each instanceof EvoluUnreadableError);
  return evolus === undefined ? { is: "database", of: me, making: false } : evoluWhere(evolus);
};
