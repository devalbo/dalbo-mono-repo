import type { HeldStore } from "dalbo-facts";
import type { NamedInBoth, StoreNamed } from "#src/storeSays.contract.ts";

/** Stores as a command is given them: by a name to be shown, and never decided by (slice-062e). */

export const storeNamed = (store: HeldStore): StoreNamed => ({ shown: store });

export const namedInBoth: NamedInBoth = (some, others) => {
  const shown = new Set(others.map((other) => other.shown));
  return some.filter((one) => shown.has(one.shown));
};
