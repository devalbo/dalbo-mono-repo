import type { JsonRoot } from "dalbo-facts";
import { jsonRootOf, type StoreConfig } from "./config.ts";

/** The folder of the repo's that its records are kept in, where a store of its config keeps any there: settings, message boxes and pages (slice-062e, Design 5). */
export const recordsFolderOf = (config: StoreConfig | null): JsonRoot | null =>
  config === null ? null : jsonRootOf(config);
