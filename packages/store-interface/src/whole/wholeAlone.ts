import type { HeldStore } from "dalbo-facts";
import type { StoreKeeping } from "#src/storeKeeping.contract.ts";
import type { KeptWhole } from "./wholeStore.contract.ts";

/** What one store by itself answers (slice-062h, Design 2): it's there or it isn't, and there's nothing to copy between. */
export const wholeAlone = (
  store: HeldStore,
  isThere: StoreKeeping<never, never, null>["isThere"],
): KeptWhole => ({
  missing: () => (isThere() ? [] : [store]),
  madeWhole: () => Promise.resolve({ is: "one" }),
});

/** What a store answers that takes anybody's rows, of any size. */
export const takesAnything: { readonly cantTake: () => Promise<readonly never[]> } = {
  cantTake: () => Promise.resolve([]),
};
