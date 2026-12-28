import {
  type DalboFacts,
  type FactStore,
  type Readings,
  type ShortHolds,
  shortHoldsOver,
  timestampSchema,
} from "dalbo-facts";

/** A store opened, with what its two calls are made of. */
type OpenedStore = FactStore<DalboFacts> & Readings<DalboFacts>;

/**
 * An opened store with the two calls a command has, made of its own parts as dalbo's `commandStoreOf` makes them (slice-033c, Design 5).
 * It keeps the calls a command isn't given, `write` among them, for what a test sets up.
 */
export const commanded = <Opened extends OpenedStore>(
  store: Opened,
): Opened & ShortHolds<DalboFacts> => ({
  ...store,
  ...shortHoldsOver(store, () => timestampSchema.parse(new Date().toISOString())),
});
