import { shownWords } from "dalbo-brands";
import { filePathSchema } from "dalbo-facts";
import { type StoreFailed, StoreUnreadableError } from "dalbo-store-interface";
import type { EvoluFolder } from "#src/node/files.ts";
import { evoluWhy, sqliteNumberOf, type Thrown } from "./faultRead.ts";

const saidOf = (failed: StoreFailed, folder: EvoluFolder) => {
  switch (failed.is) {
    case "database":
      return `${failed.author}'s Evolu database in ${folder} can't be read`;
    case "making":
      return `${failed.author}'s Evolu database couldn't be made in ${folder}`;
    case "secret":
      return `${failed.file} can't be read`;
    case "folder":
      return `${folder} can't be listed`;
  }
};

/** What of Evolu's store can't be opened, read or made: which, and in what folder. */
export const evoluUnreadable = (
  folder: EvoluFolder,
  failed: StoreFailed,
  thrown: Thrown,
): StoreUnreadableError =>
  new StoreUnreadableError(
    {
      store: "evolu",
      folder: filePathSchema.parse(folder),
      failed,
      errcode: sqliteNumberOf(thrown),
    },
    shownWords(`${saidOf(failed, folder)}: ${evoluWhy(thrown)}`),
    thrown instanceof Error ? thrown : undefined,
  );
