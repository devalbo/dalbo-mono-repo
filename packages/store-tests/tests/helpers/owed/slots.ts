/** What a scenario has, a thing at a time (slice-062d). */

/** One thing of a scenario's, put there by a step and read by a later one. */
export interface Slot<T> {
  readonly set: (it: T) => void;
  readonly get: () => T;
  /** Null where no step has given it. */
  readonly has: () => T | null;
}
export const slot = <T>(what: Error["message"]): Slot<T> => {
  const held = new Map<null, { readonly it: T }>();
  return {
    set: (it) => {
      held.set(null, { it });
    },
    has: () => held.get(null)?.it ?? null,
    get: () => {
      const has = held.get(null);
      if (has === undefined) throw new Error(`no step has given ${what} yet`);
      return has.it;
    },
  };
};
