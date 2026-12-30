import { type HeldStore, JSONL_FS } from "dalbo-facts";
import type { FailedWhere } from "dalbo-store-interface";
import { evoluFailedWhere } from "dalbo-store-evolu";
import { jsonFailedWhere } from "dalbo-store-json";
import { sqliteFailedWhere } from "dalbo-store-sqlite";

const EACH_STORES: Readonly<Record<HeldStore, FailedWhere>> = {
  sqlite: sqliteFailedWhere,
  evolu: evoluFailedWhere,
  [JSONL_FS]: jsonFailedWhere,
};

/** Where a store refused, by its own package, for one that isn't open to be asked: `facts copy` can fail at a store it's still making (slice-062e, till slice-062f). */
export const failedWhereOf = (store: HeldStore): FailedWhere => EACH_STORES[store];
