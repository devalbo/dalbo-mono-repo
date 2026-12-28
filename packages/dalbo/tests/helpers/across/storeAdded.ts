import {
  type StoreConfig,
  storeConfigSchema,
  type StoreEntry,
  storeIdSchema,
} from "#src/facts/layout/config.ts";

/**
 * `config` with `entry` added, and its id in the parity entry's list (slice-003a3, Design 6 and
 * 11): the edit a person makes by hand to add a store, checked by the schema. With no parity entry,
 * one is made over the stores there and the one added.
 */
export const withStoreAdded = (config: StoreConfig, entry: StoreEntry): StoreConfig => {
  const held = config.stores.filter((each) => each.type !== "parity");
  const parity = config.stores.find((each) => each.type === "parity");
  const over = [...(parity?.config.stores ?? held.map(({ id }) => id)), entry.id];
  const id = parity?.id ?? storeIdSchema.parse("parity");
  const stores = [...held, entry, { id, type: "parity", config: { stores: over } }];
  return storeConfigSchema.parse({ ...config, stores });
};
