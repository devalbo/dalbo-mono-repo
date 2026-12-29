import { guaranteeNameSchema, guaranteeSchema, type Guarantees } from "dalbo-vitest-preset";
import { EVERY_STORE } from "#shared-test/guarantees/everyStore.ts";
import { STORES_ON_DISK } from "#shared-test/guarantees/storesOnDisk.ts";
import { STORES_TOGETHER } from "#shared-test/guarantees/storesTogether.ts";
import { WHAT_SOME_OFFER } from "#shared-test/guarantees/whatSomeOffer.ts";

/**
 * What dalbo's stores guarantee to whoever uses one (slice-062d), each with its words in full, what it leaves out, where it comes from and who
 * needs it. A command leans on these and checks none of them itself; one that needs what isn't here adds it here first. Each has a scenario in
 * `packages/store-tests/tests/features/`, and `test-tags` says which has none.
 */
export const STORE_GUARANTEES: Guarantees = new Map(
  Object.entries({ ...EVERY_STORE, ...STORES_ON_DISK, ...WHAT_SOME_OFFER, ...STORES_TOGETHER }).map(
    ([name, row]) => [guaranteeNameSchema.parse(`store/${name}`), guaranteeSchema.parse(row)],
  ),
);
