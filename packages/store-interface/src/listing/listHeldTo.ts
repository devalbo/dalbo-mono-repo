import type { HeldStore } from "dalbo-facts";
import type { Migration } from "#src/storeKeeping.contract.ts";
import type { ListDiffers, ListHeldTo, StoreListDiffers } from "./storeList.contract.ts";

/** A store's list held to this dalbo's (slice-062, Design 2). */

const isSame = (one: Migration, other: Migration | undefined): boolean =>
  one.name === other?.name && one.hash === other.hash;

/** The start of this dalbo's is older, the whole is its own, and anything else is another's. */
export const listHeldTo: ListHeldTo = (found, own) => {
  if (found.is === "unreadable") return found;
  if (found.is !== "list") return { is: "missing", found: found.is };
  const { migrations } = found;
  const strange = migrations.find((migration, at) => !isSame(migration, own[at]));
  if (strange !== undefined) return { is: "diverged", unknown: strange.name };
  const missing = own.slice(migrations.length).map(({ name }) => name);
  return missing.length === 0 ? null : { is: "older", missing };
};

/** The store isn't this dalbo's to use: no row was read, and none was written. */
export class StoreListDiffersError extends Error implements StoreListDiffers {
  override readonly name = "StoreListDiffersError";
  readonly store: HeldStore;
  readonly differs: ListDiffers;

  constructor(store: HeldStore, differs: ListDiffers) {
    super(
      differs.is === "unreadable"
        ? `${store} can't be read: ${differs.why}`
        : `${store}'s list of migrations isn't this dalbo's: ${differs.is}`,
    );
    this.store = store;
    this.differs = differs;
  }
}
