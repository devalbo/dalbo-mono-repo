import type { LineUnreadableError } from "#src/errors/lineUnreadable.ts";
import type { StoreUnreadableError } from "#src/errors/storeUnreadable.ts";
import { inStoreSchema, type Where } from "#src/storeSays.contract.ts";

/** Where a store's fault was, for its report (slice-033d2, Design 1): whose database or secret, or which file; never a path of this computer's. */

/** A store's one database, which is nobody's. */
export const ONE_DATABASE: Where = { is: "database", of: null, making: false };

/** A file, by its place in the store's folder; null for one that can't be said so. */
export const fileWhere = (file: LineUnreadableError["log"]): Where | null => {
  const inStore = inStoreSchema.safeParse(file);
  return inStore.success ? { is: "file", file: inStore.data } : null;
};

/** What failed of a store that has each author's rows apart. */
export const evoluWhere = ({ failed }: Pick<StoreUnreadableError, "failed">): Where => {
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
